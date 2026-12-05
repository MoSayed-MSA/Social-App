import mongoose from "mongoose";
import { env } from "../config/env.js";

export const connectDB = async () => {
  try {
    await mongoose.connect(env.databaseUrl);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.log(error);
  }
};