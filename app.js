const express = require("express");
const app = express();
const dotenv = require("dotenv");
dotenv.config();
const mongoose = require("mongoose");
const bodyParser = require("body-parser");

// Prevent the process from exiting on unhandled rejections or exceptions during development
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception thrown:', err);
});

// Connect to MongoDB and handle connection errors without crashing the process
mongoose
    .connect(process.env.DATABASE_URL)
    .then(() => {
        console.log("Connected to database");
    })
    .catch((err) => {
        console.error("Database connection error:", err && err.message ? err.message : err);
    });

const db = mongoose.connection;
db.on("error", (error) => {
    console.error(error);
});
db.once("open", () => {
    console.log("Connected to database");
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const postsRouter = require("./src/routes/posts_route");
app.use("/posts", postsRouter);
const commentsRouter = require("./src/routes/comments_route");
app.use("/comments", commentsRouter);

module.exports = app;
