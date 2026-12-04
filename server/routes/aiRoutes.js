
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { generateTaskBreakdown } = require("../controllers/aiController");

router.use(protect);

router.post("/breakdown", generateTaskBreakdown);

module.exports = router;

