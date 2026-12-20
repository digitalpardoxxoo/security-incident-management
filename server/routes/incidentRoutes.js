import express from "express";
import {
  addNote,
  createIncident,
  deleteIncident,
  getDashboard,
  getIncident,
  getIncidents,
  updateIncident,
} from "../controllers/incidentController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = express.Router();

router.get("/dashboard", getDashboard);
router.route("/").get(getIncidents).post(createIncident);
router.route("/:id").get(validateObjectId, getIncident).patch(validateObjectId, updateIncident).delete(validateObjectId, deleteIncident);
router.post("/:id/notes", validateObjectId, addNote);

export default router;
