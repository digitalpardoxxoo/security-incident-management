import mongoose from "mongoose";

let connectionPromise;

export async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not configured");
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI).catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }
  await connectionPromise;
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
}

export async function requireDB(req, res, next) {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
}
