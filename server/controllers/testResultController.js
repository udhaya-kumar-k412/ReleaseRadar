const TestResult = require("../models/TestResult");

const getTestResults = async (req, res) => {
    try {
        const testResults = await TestResult.find()
            .populate("release", "version")
            .populate("service", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: testResults.length,
            data: testResults,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const createTestResult = async (req, res) => {
    try {
        const { release, service, testName, status, duration, details } = req.body;

        if (!release || !service || !testName || !testName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Release, service and test name are required",
            });
        }

        const testResult = await TestResult.create({
            release,
            service,
            testName: testName.trim(),
            status,
            duration,
            details,
        });

        res.status(201).json({
            success: true,
            data: testResult,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getTestResults,
    createTestResult,
};