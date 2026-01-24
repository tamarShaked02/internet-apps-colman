
import dotenv from "dotenv";

dotenv.config({ path: ".env.test" });

if (!process.env.MONGODB_URI) {
  process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/internet-apps-test";
}
