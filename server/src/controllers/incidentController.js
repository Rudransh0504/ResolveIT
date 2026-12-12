
import Incident from "../models/Incident.js";
import ActivityLog from "../models/activityLog.js";


export const createIncident = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    const incident = await Incident.create({
      title,
      description,
      category,
      priority,
      reportedBy: req.user.id,
      status: "Open",
    });

    await ActivityLog.create({
      incident: incident._id,
      performedBy: req.user.id,
      action: "Incident Created",
      newValue: `Incident "${incident.title}" was created`,
    });

    res.status(201).json({
      success: true,
      message: "Incident created successfully",
      incident,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const getIncidents = async (req, res) => {
  try {
    let filter = {};

    // Apply role-based filtering
    if (req.user.role === "reporter") {
      filter.reportedBy = req.user.id;
    } else if (req.user.role === "engineer") {
      filter.assignedTo = req.user.id;
    }

    // Optional filters from query parameters
    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    const incidents = await Incident.find(filter)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: incidents.length,
      incidents,
    });

  } catch (error) {
    console.error("Get incidents error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching incidents",
    });
  }
};


export const updateIncident = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    // Only admins or the assigned engineer can update an incident
    const isAdmin = req.user.role === "admin";
    const isAssignedEngineer =
      req.user.role === "engineer" &&
      incident.assignedTo?.toString() === req.user.id.toString();

    if (!isAdmin && !isAssignedEngineer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this incident",
      });
    }

    if (incident.status === "Closed") {
      return res.status(400).json({
        success: false,
        message: "Closed incidents cannot be updated",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "priority",
      "status",
      "resolutionNotes",
    ];


// Define permitted incident status transitions
const allowedTransitions = {
  "Open": ["In Progress"],
  "In Progress": ["Open", "Resolved"],
  "Resolved": ["In Progress", "Closed"],
  "Closed": [],
};

// Validate status changes before updating the incident
if (
  req.body.status !== undefined &&
  req.body.status !== incident.status
) {
  const permittedStatuses = allowedTransitions[incident.status];

  if (!permittedStatuses.includes(req.body.status)) {
    return res.status(400).json({
      success: false,
      message: `Cannot change incident status from ${incident.status} to ${req.body.status}`,
    });
  }
}


    const changes = [];

    for (const field of allowedFields) {
      if (
        req.body[field] !== undefined &&
        req.body[field] !== incident[field]
      ) {
        changes.push({
          field,
          oldValue: String(incident[field] ?? ""),
          newValue: String(req.body[field]),
        });

        incident[field] = req.body[field];
      }
    }

    if (changes.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No changes detected",
        incident,
      });
    }

    
if (changes.some((change) => change.field === "status")) {
  if (incident.status === "Resolved") {
    incident.resolvedAt = new Date();
  }

  if (incident.status === "In Progress") {
    incident.resolvedAt = null;
    incident.closedAt = null;
  }

  if (incident.status === "Closed") {
    incident.closedAt = new Date();
  }
}


    await incident.save();

    // Create an activity log for every changed field
    for (const change of changes) {
      let action = "Incident Updated";

      if (change.field === "status") {
        action = "Status Changed";
      } else if (change.field === "priority") {
        action = "Priority Changed";
      }

      await ActivityLog.create({
        incident: incident._id,
        performedBy: req.user.id,
        action,
        oldValue: `${change.field}: ${change.oldValue}`,
        newValue: `${change.field}: ${change.newValue}`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Incident updated successfully",
      incident,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const assignIncident = async (req, res) => {
  try {
    const { engineerId } = req.body;

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    const User = (await import("../models/user.js")).default;

    const engineer = await User.findOne({
      _id: engineerId,
      role: "engineer",
      isActive: true,
    });

    if (!engineer) {
      return res.status(404).json({
        success: false,
        message: "Active engineer not found",
      });
    }

    const previousAssignee = incident.assignedTo
      ? await User.findById(incident.assignedTo)
      : null;

    incident.assignedTo = engineer._id;

    await incident.save();

    await ActivityLog.create({
      incident: incident._id,
      performedBy: req.user.id,
      action: "Incident Assigned",
      oldValue: previousAssignee
        ? previousAssignee.name
        : "Unassigned",
      newValue: engineer.name,
    });

    res.status(200).json({
      success: true,
      message: "Incident assigned successfully",
      incident,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

