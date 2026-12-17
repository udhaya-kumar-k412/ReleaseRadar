const mongoose = require("mongoose");

const dependencySchema = new mongoose.Schema(
    {
        sourceService: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true,
        },
        dependentService: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true,
        },
        relationship: {
            type: String,
            default: "depends on",
        },
    },
    {
        timestamps: true,
    }
);

dependencySchema.index(
    { sourceService: 1, dependentService: 1 },
    { unique: true }
);

module.exports = mongoose.model("Dependency", dependencySchema);