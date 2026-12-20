import mongoose from "mongoose";

const ipPattern =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const investigationNoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 5000 },
    analyst: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { timestamps: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    severity: {
      type: String,
      required: true,
      enum: ["Critical", "High", "Medium", "Low"],
    },
    status: {
      type: String,
      required: true,
      enum: ["New", "Investigating", "Resolved"],
      default: "New",
    },
    affectedIp: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (value) => ipPattern.test(value),
        message: "affectedIp must be a valid IPv4 address",
      },
    },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    assignedAnalyst: { type: String, required: true, trim: true, maxlength: 100 },
    reportedAt: { type: Date, required: true, default: Date.now },
    investigationNotes: { type: [investigationNoteSchema], default: [] },
  },
  { timestamps: true }
);

incidentSchema.index({ title: "text", category: "text", assignedAnalyst: "text" });

export default mongoose.model("Incident", incidentSchema);
