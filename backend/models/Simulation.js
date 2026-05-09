const mongoose = require("mongoose");

const simulationSchema = new mongoose.Schema(
  {
    totalFloors: Number,

    currentFloor: Number,

    requests: [Number],

    visitedOrder: [Number],

    direction: String,

    totalMovement: Number,

    logs: [String]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Simulation",
  simulationSchema
);