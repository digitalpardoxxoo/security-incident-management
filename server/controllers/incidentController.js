import Incident from "../models/Incident.js";
import Activity from "../models/Activity.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function addActivity(incidentId, type, message, previousValue = null, newValue = null) {
  await Activity.create({ incident: incidentId, type, message, previousValue, newValue });
}

export const getDashboard = asyncHandler(async (req, res) => {
  const [severityRows, statusRows, recent, totals] = await Promise.all([
    Incident.aggregate([{ $group: { _id: "$severity", count: { $sum: 1 } } }]),
    Incident.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Incident.find().sort({ reportedAt: -1 }).limit(6).lean(),
    Incident.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: { $sum: { $cond: [{ $ne: ["$status", "Resolved"] }, 1, 0] } },
          critical: { $sum: { $cond: [{ $eq: ["$severity", "Critical"] }, 1, 0] } },
          resolved: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } },
        },
      },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      stats: totals[0] || { total: 0, open: 0, critical: 0, resolved: 0 },
      severity: severityRows.map((item) => ({ name: item._id, value: item.count })),
      status: statusRows.map((item) => ({ name: item._id, value: item.count })),
      recent,
    },
  });
});

export const getIncidents = asyncHandler(async (req, res) => {
  const { search, severity, status, sort = "newest" } = req.query;
  const filter = {};

  if (search?.trim()) filter.title = { $regex: search.trim(), $options: "i" };
  if (severity) {
    if (!["Critical", "High", "Medium", "Low"].includes(severity))
      throw httpError(400, "Invalid severity filter");
    filter.severity = severity;
  }
  if (status) {
    if (!["New", "Investigating", "Resolved"].includes(status))
      throw httpError(400, "Invalid status filter");
    filter.status = status;
  }
  if (!["newest", "oldest"].includes(sort))
    throw httpError(400, "Sort must be newest or oldest");

  const incidents = await Incident.find(filter).sort({ reportedAt: sort === "oldest" ? 1 : -1 });
  res.json({ success: true, count: incidents.length, data: incidents });
});

export const getIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw httpError(404, "Incident not found");
  const activities = await Activity.find({ incident: incident._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: { incident, activities } });
});

export const createIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.create(req.body);
  await addActivity(
    incident._id,
    "IncidentCreated",
    `Incident "${incident.title}" was created`,
    null,
    incident.status
  );
  res.status(201).json({ success: true, data: incident });
});

export const updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw httpError(404, "Incident not found");

  const allowed = [
    "title",
    "description",
    "severity",
    "status",
    "affectedIp",
    "category",
    "assignedAnalyst",
    "reportedAt",
  ];
  const previous = {
    severity: incident.severity,
    status: incident.status,
    assignedAnalyst: incident.assignedAnalyst,
  };

  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      incident[field] = req.body[field];
    }
  }
  await incident.save();

  if (previous.severity !== incident.severity)
    await addActivity(incident._id, "SeverityChanged", "Severity changed", previous.severity, incident.severity);
  if (previous.status !== incident.status) {
    await addActivity(incident._id, "StatusChanged", "Status changed", previous.status, incident.status);
    if (incident.status === "Resolved")
      await addActivity(incident._id, "IncidentResolved", "Incident resolved", previous.status, "Resolved");
  }
  if (previous.assignedAnalyst !== incident.assignedAnalyst)
    await addActivity(incident._id, "AnalystUpdated", "Assigned analyst updated", previous.assignedAnalyst, incident.assignedAnalyst);

  res.json({ success: true, data: incident });
});

export const addNote = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw httpError(404, "Incident not found");
  const text = req.body.text?.trim();
  if (!text) throw httpError(400, "Investigation note text is required");

  const analyst = req.body.analyst?.trim() || incident.assignedAnalyst;
  incident.investigationNotes.push({ text, analyst });
  await incident.save();
  await addActivity(incident._id, "NoteAdded", `${analyst} added an investigation note`, null, text);
  res.status(201).json({ success: true, data: incident });
});

export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) throw httpError(404, "Incident not found");
  await Activity.deleteMany({ incident: incident._id });
  res.json({ success: true, message: "Incident deleted successfully" });
});
