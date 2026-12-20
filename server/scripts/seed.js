import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Incident from "../models/Incident.js";
import Activity from "../models/Activity.js";

const now = Date.now();
const incidents = [
  ["Unauthorized SSH Login", "Repeated privileged SSH authentication attempts from an unknown source.", "Critical", "Investigating", "185.220.101.42", "Brute Force", "A. Morgan", 2],
  ["Suspicious DNS Beaconing", "Endpoint generated periodic DNS queries consistent with command-and-control activity.", "High", "New", "10.24.8.16", "Malware", "Priya Shah", 5],
  ["Ransomware File Encryption", "Rapid file renaming and encryption detected across the finance share.", "Critical", "Investigating", "10.42.3.109", "Ransomware", "Diego Ruiz", 8],
  ["Phishing Credential Harvest", "A spoofed authentication page collected employee login credentials.", "High", "Resolved", "172.16.19.71", "Phishing", "A. Morgan", 11],
  ["Unusual Data Egress", "Outbound transfer exceeded the department's normal baseline.", "Medium", "Investigating", "10.15.22.48", "Data Exfiltration", "Maya Chen", 18],
  ["Malware Hash Match", "Endpoint file matched a known remote-access trojan hash.", "Medium", "Resolved", "10.21.7.33", "Malware", "Priya Shah", 26],
  ["Firewall Policy Violation", "Blocked administrative traffic attempted to reach production servers.", "Low", "New", "192.168.50.204", "Policy Violation", "Diego Ruiz", 36],
  ["Compromised API Token", "API token exhibited access from a new geographic region.", "High", "Resolved", "203.0.113.18", "Account Compromise", "Maya Chen", 48],
];

async function seed() {
  await connectDB();
  await Promise.all([Incident.deleteMany({}), Activity.deleteMany({})]);

  for (const [title, description, severity, status, affectedIp, category, assignedAnalyst, hoursAgo] of incidents) {
    const incident = await Incident.create({
      title, description, severity, status, affectedIp, category, assignedAnalyst,
      reportedAt: new Date(now - hoursAgo * 3600 * 1000),
    });
    await Activity.create({
      incident: incident._id,
      type: "IncidentCreated",
      message: `Incident "${title}" was created`,
      newValue: status,
    });
  }

  console.log(`Seeded ${incidents.length} incidents`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
