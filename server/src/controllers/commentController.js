
import Comment from "../models/comment.js";
import Incident from "../models/Incident.js";

// Add a comment to an incident
export const addComment = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { message } = req.body;

    const incident = await Incident.findById(incidentId);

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
        message: "You cannot comment on this incident",
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    const comment = await Comment.create({
      incident: incidentId,
      author: req.user.id,
      message,
    });

    await comment.populate("author", "name email");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });

  } catch (error) {
    console.error("Add comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while adding comment",
    });
  }
};

// Get comments for an incident
export const getComments = async (req, res) => {
  try {
    const { incidentId } = req.params;

    const incident = await Incident.findById(incidentId);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isReporter =
      incident.reportedBy.toString() === req.user.id.toString();
    const isAssignedEngineer =
      incident.assignedTo?.toString() === req.user.id.toString();

    if (!isAdmin && !isReporter && !isAssignedEngineer) {
      return res.status(403).json({
        success: false,
        message: "You cannot view these comments",
      });
    }

    const comments = await Comment.find({ incident: incidentId })
      .populate("author", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });

  } catch (error) {
    console.error("Get comments error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching comments",
    });
  }
};
