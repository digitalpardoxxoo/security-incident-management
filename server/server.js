import "dotenv/config";
import { connectDB } from "./config/db.js";
import app from "./app.js";
import { getJwtSecret } from "./middleware/authenticate.js";

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
  getJwtSecret();
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`SentinelDesk API listening on port ${PORT}`)))
    .catch((error) => {
      console.error("MongoDB connection failed:", error.message);
      process.exit(1);
    });
}
