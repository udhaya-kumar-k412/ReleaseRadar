const mongoose = require("mongoose");

const testResultSchema = new mongoose.Schema(
    {
        release: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Release",
            required: true,
        },
        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true,
        },
        testName: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: ["passed", "failed", "pending"],
            default: "pending",
        },
        duration: {
            type: Number,
            default: 0,
            min: 0,
        },
        details: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("TestResult", testResultSchema);