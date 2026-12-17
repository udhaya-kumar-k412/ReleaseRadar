const express = require("express");

const {
    analyzeReleaseRisk,
} = require("../controllers/riskController");

const router = express.Router();

router.get("/:releaseId", analyzeReleaseRisk);

module.exports = router;