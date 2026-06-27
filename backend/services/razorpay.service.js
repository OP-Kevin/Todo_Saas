const Razorpay = require("razorpay");
const crypto = require("crypto");

const instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

async function createOrder(amountInPaise, currency = "INR", receipt = undefined) {
  const options = {
    amount: amountInPaise,
    currency,
    receipt: receipt || `rcpt_${Date.now()}`,
    payment_capture: 1,
  };

  const order = await instance.orders.create(options);
  return order;
}

function verifySignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  const generated_signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  return generated_signature === razorpay_signature;
}

module.exports = {
  createOrder,
  verifySignature,
};
