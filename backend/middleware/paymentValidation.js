function validateCreateOrder(req, res, next) {
  const { planId } = req.body;
  if (!planId) return res.status(400).json({ success: false, message: "planId is required" });
  next();
}

function validateVerify(req, res, next) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false, message: "Missing razorpay fields" });
  }
  next();
}

module.exports = { validateCreateOrder, validateVerify };
