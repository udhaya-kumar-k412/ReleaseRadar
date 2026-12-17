
const Dependency = require("../models/Dependency");
const Service = require("../models/Service");

const getDependencies = async (req, res) => {
    try {
        const dependencies = await Dependency.find()
            .populate("sourceService", "name")
            .populate("dependentService", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: dependencies.length,
            data: dependencies,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const createDependency = async (req, res) => {
    try {
        const { sourceService, dependentService } = req.body;

        if (!sourceService || !dependentService) {
            return res.status(400).json({
                success: false,
                message: "Both services are required",
            });
        }

        if (sourceService === dependentService) {
            return res.status(400).json({
                success: false,
                message: "A service cannot depend on itself",
            });
        }

        const [source, dependent] = await Promise.all([
            Service.findById(sourceService),
            Service.findById(dependentService),
        ]);

        if (!source || !dependent) {
            return res.status(404).json({
                success: false,
                message: "One or both services were not found",
            });
        }

        if (source.project.toString() !== dependent.project.toString()) {
            return res.status(400).json({
                success: false,
                message: "Both services must belong to the same project",
            });
        }

        const existing = await Dependency.findOne({
            sourceService,
            dependentService,
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "This dependency already exists",
            });
        }

        const dependency = await Dependency.create({
            sourceService,
            dependentService,
        });

        res.status(201).json({
            success: true,
            data: dependency,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const deleteDependency = async (req, res) => {
    try {
        const dependency = await Dependency.findByIdAndDelete(req.params.id);

        if (!dependency) {
            return res.status(404).json({
                success: false,
                message: "Dependency not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Dependency deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getDependencies,
    createDependency,
    deleteDependency,
};
