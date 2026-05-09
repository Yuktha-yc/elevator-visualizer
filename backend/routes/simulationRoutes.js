const express = require("express");
const router = express.Router();

const Simulation = require("../models/Simulation");

/*
SAVE SIMULATION
*/
router.post("/", async (req, res) => {
  try {
    const simulation = await Simulation.create(req.body);

    res.status(201).json(simulation);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

/*
GET ALL HISTORY
*/
router.get("/", async (req, res) => {
  try {
    const history = await Simulation.find().sort({
      createdAt: -1
    });

    res.json(history);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

/*
DELETE HISTORY
*/
router.delete("/", async (req, res) => {
  try {
    await Simulation.deleteMany();

    res.json({
      message: "History Cleared"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;