const express = require("express");
const router = express.Router();

const History = require("../models/History");

// SAVE
router.post("/save", async (req, res) => {
  const data = await History.create(req.body);
  res.json(data);
});

// GET ALL
router.get("/", async (req, res) => {
  const data = await History.find().sort({ createdAt: -1 });
  res.json(data);
});

module.exports = router;