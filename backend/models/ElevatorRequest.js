const mongoose = require("mongoose");

const elevatorRequestSchema = new mongoose.Schema(
  {
    floor: Number,
    direction: String, // "up" or "down"
    status: {
      type: String,
      default: "pending",
    },
    assignedElevator: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("ElevatorRequest", elevatorRequestSchema);