const Release = require("../models/Release");
const TestResult = require("../models/TestResult");
const Dependency = require("../models/Dependency");
const calculateRisk = require("../utils/riskCalculator");

const analyzeReleaseRisk = async (req, res) => {
    try {
        const release = await Release.findById(req.params.releaseId);

        if (!release) {
            return res.status(404).json({
                success: false,
                message: "Release not found",
            });
        }

        const testResults = await TestResult.find({
            release: release._id,
        });

        const dependencies = await Dependency.find({
            sourceService: { $in: testResults.map((test) => test.service) },
        });

        const risk = calculateRisk(testResults, dependencies.length);

        release.riskScore = risk.score;
        release.riskLevel = risk.level;

        await release.save();

        res.status(200).json({
            success: true,
            release: release.version,
            risk,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    analyzeReleaseRisk,
};