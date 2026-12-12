
import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    incidentId: {
      type: String,
      unique: true,
    },

    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Incident description is required"],
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "Infrastructure",
        "Network",
        "Application",
        "Database",
        "Security",
        "Other",
      ],
      default: "Other",
    },

    priority: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    resolutionNotes: {
      type: String,
      trim: true,
      default: "",
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Generate a unique incident ID before saving
incidentSchema.pre("validate", function () {
  if (!this.incidentId && this.isNew) {
    this.incidentId = `INC-${Date.now()}-${Math.floor(
      Math.random() * 1000
    )}`;
  }
});

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;
