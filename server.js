
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.static("public"));

const taskRoutes = require("./routes/taskRoutes");

app.use("/api/tasks", taskRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("DayFlow Backend is Running!");
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error);
    });
