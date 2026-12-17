
const Release = require("../models/Release");
const Project = require("../models/Project");
const TestResult = require("../models/TestResult");

const getReleases = async (req, res) => {
    try {
        const releases = await Release.find()
            .populate("project", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: releases.length,
            data: releases,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const createRelease = async (req, res) => {
    try {
        const { project, version, description, environment } = req.body;

        if (!project || !version || !version.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project and release version are required",
            });
        }

        const existingProject = await Project.findById(project);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const release = await Release.create({
            project,
            version: version.trim(),
            description: description?.trim() || "",
            environment: environment || "staging",
        });

        res.status(201).json({
            success: true,
            data: release,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const updateRelease = async (req, res) => {
    try {
        const {
            project,
            version,
            description,
            environment,
            status,
        } = req.body;

        const release = await Release.findById(req.params.id);

        if (!release) {
            return res.status(404).json({
                success: false,
                message: "Release not found",
            });
        }

        if (version !== undefined) {
            if (!version.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Release version cannot be empty",
                });
            }
            release.version = version.trim();
        }

        if (description !== undefined) {
            release.description = description.trim();
        }

        if (environment !== undefined) {
            if (!["development", "staging", "production"].includes(environment)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid deployment environment",
                });
            }
            release.environment = environment;
        }

        if (status !== undefined) {
            if (
                ![
                    "planned",
                    "in-progress",
                    "deployed",
                    "failed",
                    "rolled-back",
                ].includes(status)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid release status",
                });
            }
            release.status = status;
        }

        if (project !== undefined) {
            const existingProject = await Project.findById(project);

            if (!existingProject) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found",
                });
            }

            release.project = project;
        }

        await release.save();

        res.status(200).json({
            success: true,
            data: release,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const deleteRelease = async (req, res) => {
    try {
        const release = await Release.findById(req.params.id);

        if (!release) {
            return res.status(404).json({
                success: false,
                message: "Release not found",
            });
        }

        const testResult = await TestResult.findOne({
            release: release._id,
        });

        if (testResult) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete a release linked to test results",
            });
        }

        await release.deleteOne();

        res.status(200).json({
            success: true,
            message: "Release deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getReleases,
    createRelease,
    updateRelease,
    deleteRelease,
};
