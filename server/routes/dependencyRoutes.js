
const express = require("express");

const {
    getDependencies,
    createDependency,
    deleteDependency,
} = require("../controllers/dependencyController");

const router = express.Router();

router.get("/", getDependencies);
router.post("/", createDependency);
router.delete("/:id", deleteDependency);

module.exports = router;
