const Department = require("../models/Department");
const Plan = require("../models/Plan");
const Payment = require("../models/payment.model");
const { createOrder: razorCreateOrder, verifySignature } = require("../services/razorpay.service");

function generateTransactionId() {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const dateStr = `${y}${m}${d}`;
  return `TXN-${dateStr}-${Math.floor(100000 + Math.random() * 900000)}`;
}

const createOrder = async (req, res) => {
  try {
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ success: false, message: "planId is required" });

    const plan = await Plan.findById(planId);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });

    // only admin or super admin can create order for their department
    if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });
    const userRole = (req.user.role || "").toString().toLowerCase();
    if (!(userRole === "admin" || userRole === "super admin" || userRole === "superadmin")) {
      return res.status(403).json({ success: false, message: "Only admins can create orders" });
    }

    const amountPaise = Math.round((plan.price || 0) * 100);
    const order = await razorCreateOrder(amountPaise, "INR");

    // create a pending payment record
    const txnId = generateTransactionId();
    const payment = new Payment({
      transactionId: txnId,
      razorpayOrderId: order.id,
      userId: req.user._id,
      userName: req.user.name || req.user.email,
      adminId: req.user._id,
      departmentId: req.user.department?._id || req.user.department,
      departmentName: req.user.department?.name || undefined,
      planId: plan._id,
      planName: plan.name,
      amount: plan.price,
      currency: order.currency || "INR",
      status: "PENDING",
    });

    await payment.save();

    res.json({ success: true, orderId: order.id, amount: plan.price, currency: order.currency || "INR", key: process.env.RAZORPAY_KEY_ID, transactionId: txnId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { planId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing required razorpay fields" });
    }

    // prevent duplicate verification
    const existing = await Payment.findOne({ razorpayPaymentId: razorpay_payment_id });
    if (existing && existing.status === "SUCCESS") {
      return res.status(400).json({ success: false, message: "Payment already verified" });
    }

    const valid = verifySignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature });
    if (!valid) return res.status(400).json({ success: false, message: "Invalid signature" });

    // find payment by order id
    let payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) {
      // fallback: create new record
      payment = new Payment({
        transactionId: generateTransactionId(),
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        userId: req.user?._id,
        userName: req.user?.name || req.user?.email,
        adminId: req.user?._id,
        departmentId: req.user?.department?._id || req.user?.department,
        departmentName: req.user?.department?.name,
        planId,
        planName: "",
        amount: 0,
        currency: "INR",
        status: "PENDING",
      });
    }

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.status = "SUCCESS";
    payment.paidAt = new Date();
    payment.paymentMethod = "razorpay";

    await payment.save();

    // update department subscription
    if (payment.departmentId && planId) {
      const department = await Department.findById(payment.departmentId);
      const plan = await Plan.findById(planId);
      if (department && plan) {
        department.isPlanActive = true;
        department.planType = plan.name;
        const days = plan.durationDays || 30;
        department.planExpireDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
        await department.save();
      }
    }

    res.json({ success: true, message: "Payment verified successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const listPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "", status, from, to, sort = "-createdAt" } = req.query;
    const q = {};
    if (status) q.status = status.toUpperCase();
    if (search) {
      q.$or = [
        { transactionId: { $regex: search, $options: "i" } },
        { departmentName: { $regex: search, $options: "i" } },
        { userName: { $regex: search, $options: "i" } },
        { planName: { $regex: search, $options: "i" } },
      ];
    }
    if (from || to) {
      q.createdAt = {};
      if (from) q.createdAt.$gte = new Date(from);
      if (to) q.createdAt.$lte = new Date(to);
    }

    // super admin sees all
    const userRole = (req.user?.role || "").toString().toLowerCase();
    if (userRole === "admin" || userRole === "1" ) {
      // restrict to user's department
      q.departmentId = req.user.department?._id || req.user.department;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Payment.find(q).sort(sort).skip(skip).limit(Number(limit)),
      Payment.countDocuments(q),
    ]);

    res.json({ success: true, items, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id);
    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  listPayments,
  getPayment,
};
