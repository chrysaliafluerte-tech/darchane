import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import darshanRoutes from "./routes/darshanRoutes.js";

dotenv.config({ path: "./.env" });

const app = express();
const PORT = process.env.PORT || 6001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("DarshanEase API running");
});

app.use("/api", darshanRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("MongoDB connected successfully");
    app.listen(PORT, () => {
      console.log(`Running @ ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error: ", err);
  });
