import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getJwtSecret, SESSION_COOKIE } from "../middleware/authenticate.js";
import { connectDB } from "../config/db.js";

const SESSION_TTL_MS = 60 * 60 * 1000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
};

function authError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validateCredentials(email, password) {
  if (typeof email !== "string" || !emailPattern.test(email.trim()) || email.length > 254) {
    throw authError(400, "A valid email address is required");
  }
  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    throw authError(400, "Password must be between 12 and 128 characters");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw authError(400, "Password must not exceed 72 UTF-8 bytes");
  }
}

function setSessionCookie(res, user) {
  const token = jwt.sign(
    { email: user.email },
    getJwtSecret(),
    { subject: user.id, algorithm: "HS256", expiresIn: "1h" }
  );
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_TTL_MS });
}

function publicUser(user) {
  return { id: user.id, email: user.email };
}

export async function register(req, res, next) {
  try {
    const { email, password } = req.body || {};
    validateCredentials(email, password);
    const normalizedEmail = email.trim().toLowerCase();
    await connectDB();
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email: normalizedEmail, passwordHash });
    setSessionCookie(res, user);
    res.status(201).json({ success: true, data: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      throw authError(400, "Email and password are required");
    }
    if (email.length > 254 || password.length > 128 || Buffer.byteLength(password, "utf8") > 72) {
      throw authError(400, "Invalid email or password");
    }
    await connectDB();
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    const validPassword = user && await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) throw authError(401, "Invalid email or password");

    setSessionCookie(res, user);
    res.json({ success: true, data: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
  res.json({ success: true, message: "Signed out" });
}

export function currentUser(req, res) {
  res.json({ success: true, data: req.user });
}
