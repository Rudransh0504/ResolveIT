
import ActivityLog from "../models/activityLog.js";
import Incident from "../models/Incident.js";

export const getIncidentActivity = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.incidentId);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    // Check whether the user can access this incident
    const isAdmin = req.user.role === "admin";
    const isReporter =
      incident.reportedBy.toString() === req.user.id.toString();
    const isAssignedEngineer =
      incident.assignedTo?.toString() === req.user.id.toString();

    if (!isAdmin && !isReporter && !isAssignedEngineer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this activity",
      });
    }

    const activities = await ActivityLog.find({
      incident: incident._id,
    })
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
