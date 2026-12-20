import express from "express";
import { rateLimit } from "express-rate-limit";
import { currentUser, login, logout, register } from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler(req, res) {
    res.status(429).json({ success: false, message: "Too many attempts. Try again later." });
  },
});

router.post("/register", authRateLimit, register);
router.post("/login", authRateLimit, login);
router.post("/logout", logout);
router.get("/me", authenticate, currentUser);

export default router;
