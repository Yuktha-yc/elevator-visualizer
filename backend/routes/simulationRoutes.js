import { useState } from "react";

import Building from "../components/Building";
import Logs from "../components/Logs";
import StatsPanel from "../components/StatsPanel";
import PerformancePanel from "../components/PerformancePanel";
import ControlPanel from "../components/ControlPanel";

import API from "../services/api";

function Simulation() {

  const [totalFloors, setTotalFloors] = useState("");
  const [currentFloor, setCurrentFloor] = useState("");
  const [requests, setRequests] = useState("");

  const [visitedFloors, setVisitedFloors] = useState([]);
  const [pendingFloors, setPendingFloors] = useState([]);

  const [logs, setLogs] = useState([]);

  const [direction, setDirection] = useState("UP ⬆");
  const [speed, setSpeed] = useState(1500);

  const [startingFloor, setStartingFloor] = useState("");
  const [completedOrder, setCompletedOrder] = useState([]);

  const [expectedTime, setExpectedTime] = useState(0);
  const [actualTime, setActualTime] = useState(0);

  const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const calculateEstimatedTime = () => {
    if (!currentFloor || !requests) return 0;

    const reqs = requests
      .split(",")
      .map((item) => Number(item.trim()))
      .filter((n) => !isNaN(n));

    let totalMovement = 0;
    let position = Number(currentFloor);

    reqs.forEach((floor) => {
      totalMovement += Math.abs(floor - position);
      position = floor;
    });

    return (totalMovement * speed) / 1000;
  };

  const estimatedTime = calculateEstimatedTime();

  const startSimulation = async () => {

    if (!totalFloors || !currentFloor || !requests) {
      alert("Please enter Total Floors, Current Floor and Requested Floors.");
      return;
    }

    const startTime = performance.now();
    setExpectedTime(estimatedTime);

    setVisitedFloors([]);
    setCompletedOrder([]);
    setLogs([]);

    const currentFloorNum = Number(currentFloor);
    const totalFloorsNum = Number(totalFloors);

    if (currentFloorNum < 1 || currentFloorNum > totalFloorsNum) {
      alert(`Current Floor must be between 1 and ${totalFloorsNum}`);
      return;
    }

    setStartingFloor(currentFloorNum);

    const requestArray = requests
      .split(",")
      .map((item) => Number(item.trim()))
      .filter((n) => !isNaN(n));

    const invalidFloors = requestArray.filter(
      (floor) => floor < 1 || floor > totalFloorsNum
    );

    if (invalidFloors.length > 0) {
      alert(`Invalid Floor(s): ${invalidFloors.join(", ")}`);
      return;
    }

    setPendingFloors(requestArray);

    let up = requestArray
      .filter((f) => f >= currentFloorNum)
      .sort((a, b) => a - b);

    let down = requestArray
      .filter((f) => f < currentFloorNum)
      .sort((a, b) => b - a);

    const order = [...up, ...down];

    const newLogs = [];

    // 📊 Floor frequency tracking
    const floorFrequency = {};

    for (let floor of order) {

      setDirection(floor > currentFloorNum ? "UP ⬆" : "DOWN ⬇");

      newLogs.push(`Elevator moving to Floor ${floor}`);
      setLogs([...newLogs]);

      await sleep(speed);

      setCurrentFloor(floor);

      setVisitedFloors((prev) => [...prev, floor]);

      setPendingFloors((prev) =>
        prev.filter((f) => f !== floor)
      );

      // 📊 frequency update
      floorFrequency[floor] = (floorFrequency[floor] || 0) + 1;

      newLogs.push(`Successfully served Floor ${floor}`);
      setLogs([...newLogs]);
    }

    setCompletedOrder(order);

    newLogs.push("Simulation Completed ✅");
    setLogs([...newLogs]);

    const endTime = performance.now();
    const actual = (endTime - startTime) / 1000;

    setActualTime(actual);

    // 🧠 FIXED FINAL DIRECTION (NOT STATE RELIANCE)
    const finalDirection =
      order.length > 1
        ? order[order.length - 1] > currentFloorNum
          ? "UP ⬆"
          : "DOWN ⬇"
        : "STAY";

    try {
      await API.post("/History/save", {
        totalFloors: totalFloorsNum,
        startFloor: currentFloorNum,
        requestedFloors: requestArray,
        visitedFloors: order,
        totalTime: actual,
        algorithm: "SCAN",
        direction: finalDirection,
        floorFrequency
      });
    } catch (error) {
      console.log(error);
    }
  };

  const resetSimulation = () => {
    setVisitedFloors([]);
    setPendingFloors([]);
    setLogs([]);
    setRequests("");
    setCurrentFloor("");
    setTotalFloors("");
    setCompletedOrder([]);
    setStartingFloor("");
    setExpectedTime(0);
    setActualTime(0);
    setDirection("UP ⬆");
  };

  return (
    <div className="simulation-page">

      <div className="top-layout">

        <div className="left-panel">

          <ControlPanel
            totalFloors={totalFloors}
            setTotalFloors={setTotalFloors}
            currentFloor={currentFloor}
            setCurrentFloor={setCurrentFloor}
            requests={requests}
            setRequests={setRequests}
            direction={direction}
            setDirection={setDirection}
            speed={speed}
            setSpeed={setSpeed}
            estimatedTime={estimatedTime}
            startSimulation={startSimulation}
            resetSimulation={resetSimulation}
          />

          <div className="info-row">

            <div className="guide-panel">
              <h2>📘 Simulation Guide</h2>
              <p>🔵 Current Floor</p>
              <p>🟢 Visited Floor</p>
              <p>🔴 Pending Request</p>
              <p>📍 Starting Floor</p>
              <p>⚡ Fast Movement</p>
            </div>

            <div className="completion-panel">
              <h2>✅ Visited Order</h2>
              <p>{completedOrder.join(" → ")}</p>
            </div>

          </div>

        </div>

        <div className="right-panel">
          <Building
            totalFloors={Number(totalFloors) || 0}
            currentFloor={Number(currentFloor) || 0}
            visitedFloors={visitedFloors}
            pendingFloors={pendingFloors}
            startingFloor={startingFloor}
          />
        </div>

      </div>

      <div className="bottom-layout">

        <StatsPanel
          direction={direction}
          visitedFloors={visitedFloors}
          currentFloor={currentFloor}
          pendingFloors={pendingFloors}
        />

        <PerformancePanel
          expectedTime={expectedTime}
          actualTime={actualTime}
        />

        <Logs logs={logs} />

      </div>

    </div>
  );
}

export default Simulation;