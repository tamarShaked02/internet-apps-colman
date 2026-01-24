import dotenv from "dotenv";

dotenv.config({ path: ".env.test" });

if (!process.env.MONGODB_URI) {
  process.env.MONGODB_URI = "mongodb://localhost:27017/internet-apps-test";
}
