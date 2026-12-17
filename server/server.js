
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const projectRoutes = require("./routes/projectRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const dependencyRoutes = require("./routes/dependencyRoutes");
const releaseRoutes = require("./routes/releaseRoutes");
const testResultRoutes = require("./routes/testResultRoutes");
const riskRoutes = require("./routes/riskRoutes");
const authRoutes = require("./routes/authRoutes");
const { protect, authorize } = require("./middleware/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

const adminWritesOnly = (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next();
    }

    return authorize("admin")(req, res, next);
};

app.use("/api/auth", authRoutes);

app.use("/api/projects", protect, adminWritesOnly, projectRoutes);
app.use("/api/services", protect, adminWritesOnly, serviceRoutes);
app.use("/api/dependencies", protect, adminWritesOnly, dependencyRoutes);
app.use("/api/releases", protect, adminWritesOnly, releaseRoutes);
app.use("/api/test-results", protect, adminWritesOnly, testResultRoutes);
app.use("/api/risk", protect, adminWritesOnly, riskRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ReleaseRadar API is running!",
        status: "healthy",
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`ReleaseRadar server running on port ${PORT}`);
    });
};

startServer();
