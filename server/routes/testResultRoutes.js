const express = require("express");

const {
    getTestResults,
    createTestResult,
} = require("../controllers/testResultController");

const router = express.Router();

router.get("/", getTestResults);
router.post("/", createTestResult);

module.exports = router;