const Department = require("../models/Department");
const User = require("../models/User");
const ROLES =
require("../utils/enums/roles");
const createDepartment = async (req, res) => {
  try {
    const { name } = req.body;

    const departmentExists = await Department.findOne({ name });

    if (departmentExists) {
      return res.status(400).json({
        message: "Department already exists",
      });
    }

    const department = await Department.create({
      name,
    });

    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const assignAdmin = async (req, res) => {
  try {
    const { userId, departmentId } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const department = await Department.findById(departmentId);

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    user.role = ROLES.ADMIN;

    user.department = departmentId;

    await user.save();

    department.admins.push(user._id);

    await department.save();

    res.json({
      success: true,
      message: "Admin assigned successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const addEmployee = async (req, res) => {
  try {
    const { email, departmentName } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    if (!departmentName || typeof departmentName !== "string" || !departmentName.trim()) {
      return res.status(400).json({
        message: "Department name is required",
      });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedDepartmentName = departmentName.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        message: "Invalid email",
      });
    }

    const user = await User.findOne({ email: trimmedEmail });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const department = await Department.findOne({ name: trimmedDepartmentName });
    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    if (user.department) {
      return res.status(409).json({
        message: "User already assigned to a department",
      });
    }

    user.department = department._id;
    await user.save();

    await Department.findByIdAndUpdate(department._id, {
      $addToSet: { users: user._id },
    });

    const updatedUser = await User.findById(user._id).populate("department", "name");
    const updatedDepartment = await Department.findById(department._id)
      .populate("users", "name email")
      .populate("admins", "name email");

    res.json({
      success: true,
      message: "Employee added successfully",
      user: updatedUser,
      department: updatedDepartment,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({})
      .populate("admins", "name email")
      .populate("users", "name email");
    res.json(departments);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createDepartment,
  assignAdmin,
  addEmployee,
  getDepartments,
};
