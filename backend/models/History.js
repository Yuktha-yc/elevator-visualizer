const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
  {
    totalFloors: Number,
    startFloor: Number,

    direction: String,

    requestedFloors: [Number],
    visitedFloors: [Number],

    totalTime: Number,
    algorithm: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("History", historySchema);