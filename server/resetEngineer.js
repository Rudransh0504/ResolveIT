
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./src/models/user.js";

dotenv.config();

const resetEngineer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOne({
      email: "test@resolveit.com",
    });

    if (!user) {
      console.log("User not found.");
      return;
    }

    user.password = await bcrypt.hash("Engineer@123", 12);
    user.role = "engineer";
    user.isActive = true;

    await user.save();

    console.log("Engineer account updated successfully!");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

resetEngineer();
