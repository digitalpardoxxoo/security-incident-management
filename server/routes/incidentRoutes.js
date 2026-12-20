import express from "express";
import {
  addNote,
  createIncident,
  deleteIncident,
  getDashboard,
  getIncident,
  getIncidents,
  loadDemoIncidents,
  updateIncident,
} from "../controllers/incidentController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireDB } from "../config/db.js";

const router = express.Router();

router.use(authenticate, requireDB);
router.get("/dashboard", getDashboard);
router.post("/demo-data", loadDemoIncidents);
router.route("/").get(getIncidents).post(createIncident);
router.route("/:id").get(validateObjectId, getIncident).patch(validateObjectId, updateIncident).delete(validateObjectId, deleteIncident);
router.post("/:id/notes", validateObjectId, addNote);

export default router;
