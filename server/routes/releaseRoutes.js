
const express = require("express");

const {
    getReleases,
    createRelease,
    updateRelease,
    deleteRelease,
} = require("../controllers/releaseController");

const router = express.Router();

router.get("/", getReleases);
router.post("/", createRelease);
router.put("/:id", updateRelease);
router.delete("/:id", deleteRelease);

module.exports = router;
