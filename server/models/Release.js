const mongoose = require("mongoose");

const releaseSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },
        version: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
        },
        environment: {
            type: String,
            enum: ["development", "staging", "production"],
            default: "staging",
        },
        status: {
            type: String,
            enum: ["planned", "in-progress", "deployed", "failed", "rolled-back"],
            default: "planned",
        },
        riskScore: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
        riskLevel: {
            type: String,
            enum: ["low", "medium", "high", "critical"],
            default: "low",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Release", releaseSchema);