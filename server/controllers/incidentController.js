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

export const loadDemoIncidents = asyncHandler(async (_req, res) => {
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  // Stable IDs make concurrent seed requests collide instead of duplicating the batch.
  const demoFixtures = [
    {
      _id: "000000000000000000000001",
      title: "Phishing credential lure",
      description: "Fictional training report; no real system or user was affected.",
      severity: "High",
      status: "Investigating",
      affectedIp: "192.0.2.10",
      category: "Phishing",
      assignedAnalyst: "Demo Analyst",
      reportedAt: new Date(now - day),
    },
    {
      _id: "000000000000000000000002",
      title: "Suspicious PowerShell activity",
      description: "Simulated endpoint alert for a tabletop exercise.",
      severity: "High",
      status: "New",
      affectedIp: "198.51.100.12",
      category: "Endpoint",
      assignedAnalyst: "Demo Analyst",
      reportedAt: new Date(now - 2 * day),
    },
    {
      _id: "000000000000000000000003",
      title: "Repeated failed VPN sign-ins",
      description: "Fictional authentication alert for demonstration purposes.",
      severity: "Medium",
      status: "Investigating",
      affectedIp: "203.0.113.24",
      category: "Access Control",
      assignedAnalyst: "Demo Analyst",
      reportedAt: new Date(now - 3 * day),
    },
    {
      _id: "000000000000000000000004",
      title: "Test malware alert quarantined",
      description: "Simulated malware alert; the fictional file was quarantined.",
      severity: "Critical",
      status: "Resolved",
      affectedIp: "192.0.2.33",
      category: "Malware",
      assignedAnalyst: "Demo Analyst",
      reportedAt: new Date(now - 4 * day),
    },
    {
      _id: "000000000000000000000005",
      title: "Unapproved USB device reported",
      description: "Fictional policy report for security workflow demonstration.",
      severity: "Medium",
      status: "New",
      affectedIp: "198.51.100.44",
      category: "Policy Violation",
      assignedAnalyst: "Demo Analyst",
      reportedAt: new Date(now - 5 * day),
    },
    {
      _id: "000000000000000000000006",
      title: "Simulated DNS beacon alert",
      description: "Tabletop exercise alert; no real network activity occurred.",
      severity: "High",
      status: "Resolved",
      affectedIp: "203.0.113.56",
      category: "Network",
      assignedAnalyst: "Demo Analyst",
      reportedAt: new Date(now - 6 * day),
    },
    {
      _id: "000000000000000000000007",
      title: "Lost test laptop report",
      description: "Fictional lost-device report created for demonstration.",
      severity: "Low",
      status: "New",
      affectedIp: "192.0.2.77",
      category: "Lost Device",
      assignedAnalyst: "Demo Analyst",
      reportedAt: new Date(now - 7 * day),
    },
  ];
  const existingIds = await Incident.distinct("_id", {
    _id: { $in: demoFixtures.map(({ _id }) => _id) },
  });
  const existingIdSet = new Set(existingIds.map((id) => id.toString()));
  const missingFixtures = demoFixtures.filter(({ _id }) => !existingIdSet.has(_id));

  if (!missingFixtures.length) {
    return res.json({
      success: true,
      count: 0,
      data: [],
      message: "Demo incidents are already loaded",
    });
  }

  const incidents = await Incident.insertMany(missingFixtures);

  await Activity.insertMany(
    incidents.map((incident) => ({
      incident: incident._id,
      type: "IncidentCreated",
      message: `Incident "${incident.title}" was created`,
      newValue: incident.status,
    }))
  );

  res.status(201).json({ success: true, count: incidents.length, data: incidents });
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

  const analyst = req.user.email;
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
