
import User from "../models/user.js";

// Get all users (Admin only)
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });

  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching users",
    });
  }
};

// Get all engineers (Admin only)
export const getEngineers = async (req, res) => {
  try {
    const engineers = await User.find({
      role: "engineer",
      isActive: true,
    })
      .select("name email department")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: engineers.length,
      engineers,
    });

  } catch (error) {
    console.error("Get engineers error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching engineers",
    });
  }
};
