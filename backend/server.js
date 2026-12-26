const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// DB connect
connectDB();

// middleware
app.use(cors());
app.use(express.json());

// routes
app.use("/api/History", require("./routes/HistoryRoutes"));


const PORT = 5000;

app.listen(PORT, () => {
  console.log("Server running on port 5000");
});