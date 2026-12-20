import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "IncidentCreated",
        "SeverityChanged",
        "StatusChanged",
        "AnalystUpdated",
        "NoteAdded",
        "IncidentResolved",
      ],
    },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    previousValue: { type: String, default: null },
    newValue: { type: String, default: null },
  },
  { timestamps: true }
);

activitySchema.index({ incident: 1, createdAt: 1 });

export default mongoose.model("Activity", activitySchema);
