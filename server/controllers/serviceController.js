const Service = require("../models/Service");
const Project = require("../models/Project");
const Dependency = require("../models/Dependency");
const TestResult = require("../models/TestResult");

const getServices = async (req, res) => {
    try {
        const services = await Service.find()
            .populate("project", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: services.length,
            data: services,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const createService = async (req, res) => {
    try {
        const { name, project, description } = req.body;

        if (!name || !name.trim() || !project) {
            return res.status(400).json({
                success: false,
                message: "Service name and project are required",
            });
        }

        const existingProject = await Project.findById(project);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const service = await Service.create({
            name: name.trim(),
            project,
            description: description?.trim() || "",
        });

        res.status(201).json({
            success: true,
            data: service,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const updateService = async (req, res) => {
    try {
        const { name, project, description, status } = req.body;

        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Service name cannot be empty",
                });
            }
            service.name = name.trim();
        }

        if (description !== undefined) {
            service.description = description.trim();
        }

        if (status !== undefined) {
            if (!["active", "inactive"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid service status",
                });
            }
            service.status = status;
        }

        if (project !== undefined) {
            const existingProject = await Project.findById(project);

            if (!existingProject) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found",
                });
            }

            service.project = project;
        }

        await service.save();

        res.status(200).json({
            success: true,
            data: service,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const deleteService = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        const [dependency, testResult] = await Promise.all([
            Dependency.findOne({
                $or: [
                    { sourceService: service._id },
                    { dependentService: service._id },
                ],
            }),
            TestResult.findOne({ service: service._id }),
        ]);

        if (dependency || testResult) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete a service linked to dependencies or test results",
            });
        }

        await service.deleteOne();

        res.status(200).json({
            success: true,
            message: "Service deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getServices,
    createService,
    updateService,
    deleteService,
};