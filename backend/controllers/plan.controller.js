const mongoose = require("mongoose");
const Plan = require("../models/Plan");
const Department = require("../models/Department");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const createPlan = async (req, res) => {
  try {
    const { name, price, duration, durationDays, features, maxUsers, isActive } = req.body;

    const plan = await Plan.create({
      name,
      price,
      duration: duration || undefined,
      durationDays: typeof durationDays === "number" ? durationDays : undefined,
      maxUsers,
      features,
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    res.status(201).json({
      success: true,
      plan,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({});
    res.json(plans);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getPublicPlans = async (req, res) => {
  try {
    const query = { isActive: true };
    const plans = await Plan.find(query)
      .sort({ price: 1 })
      .limit(3);
    console.log("GET /api/plans/public ->", plans.length, "active plan(s) returned");
    res.json(plans);
  } catch (error) {
    console.error("GET /api/plans/public error:", error);
    res.status(500).json({
      message: error.message,
    });
  }
};

const getPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("PLAN ID =", req.params.id);
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid plan ID" });
    }
    const plan = await Plan.findById(id);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
    res.json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid plan ID" });
    }
    const { name, price, duration, durationDays, maxUsers, features, isActive } = req.body;

    // Basic validation
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }
    if (price === undefined || typeof price !== "number" || price <= 0) {
      return res.status(400).json({ success: false, message: "Price must be a positive number" });
    }
    if ((duration === undefined || typeof duration !== "string" || !duration.trim()) && (durationDays === undefined || typeof durationDays !== "number" || durationDays <= 0)) {
      return res.status(400).json({ success: false, message: "Duration is required" });
    }
    if (maxUsers === undefined || typeof maxUsers !== "number" || !Number.isInteger(maxUsers) || (maxUsers <= 0 && maxUsers !== -1)) {
      return res.status(400).json({ success: false, message: "maxUsers must be a positive integer or -1 for unlimited" });
    }
    if (!Array.isArray(features) || features.some((f) => typeof f !== "string")) {
      return res.status(400).json({ success: false, message: "features must be an array of strings" });
    }

    const plan = await Plan.findById(id);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });

    plan.name = name;
    plan.price = price;
    plan.duration = duration || plan.duration;
    plan.durationDays = typeof durationDays === "number" ? durationDays : plan.durationDays;
    plan.maxUsers = maxUsers;
    plan.features = features;
    plan.isActive = typeof isActive === "boolean" ? isActive : plan.isActive;

    await plan.save();

    res.json({ success: true, message: "Plan updated successfully", data: plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deletePlan = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid plan ID" });
    }
    const plan = await Plan.findById(id);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });

    // Prevent deletion if any department has active subscription for this plan
    const activeDept = await Department.findOne({ isPlanActive: true, planType: plan.name });
    if (activeDept) {
      return res.status(400).json({ success: false, message: "Cannot delete plan with active subscriptions" });
    }

    await Plan.findByIdAndDelete(id);
    res.json({ success: true, message: "Plan deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPlan,
  getPlans,
  getPublicPlans,
  getPlanById,
  updatePlan,
  deletePlan,
};
