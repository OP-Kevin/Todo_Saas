const express = require("express");
const payment = require("../controllers/payment.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");
const router = express.Router();

router.post(
  "/payments/create-order",
  protect,
  authorizeRoles("Admin", "Super Admin"),
  /* #swagger.tags = ['Payment'] */
  /* #swagger.summary = 'Create a Razorpay order for a plan' */
  /* #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
          planId: '605c5f4a8f1b2c0017b1c8ad'
        }
  } */
  payment.createOrder,
);

router.post(
  "/payments/verify",
  protect,
  /* #swagger.tags = ['Payment'] */
  /* #swagger.summary = 'Verify Razorpay payment after checkout' */
  /* #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
          planId: '605c5f4a8f1b2c0017b1c8ad',
          razorpay_order_id: 'order_DBJOWzybf0sJbb',
          razorpay_payment_id: 'pay_DBJOWzybf0sJbb',
          razorpay_signature: 'signature'
        }
  } */
  payment.verifyPayment,
);

router.get(
  "/payments",
  protect,
  authorizeRoles("Super Admin"),
  /* #swagger.tags = ['Payment'] */
  /* #swagger.summary = 'List all payments' */
  payment.listPayments,
);

router.get(
  "/payments/my-department",
  protect,
  authorizeRoles("Admin", "Super Admin"),
  /* #swagger.tags = ['Payment'] */
  /* #swagger.summary = 'List payments for the current admin department' */
  payment.listPayments,
);

router.get(
  "/payments/:id",
  protect,
  /* #swagger.tags = ['Payment'] */
  /* #swagger.summary = 'Retrieve a payment by ID' */
  payment.getPayment,
);

module.exports = router;
