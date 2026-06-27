const express = require("express");
const { createPlan, getPlans, getPublicPlans, getPlanById, updatePlan, deletePlan } = require("../controllers/plan.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");
const { validateCreatePlan } = require("../middleware/planValidation.middleware");
const ROLES = require("../utils/enums/roles");
const router = express.Router();

router.post(
  "/create-plan",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validateCreatePlan,
  /* #swagger.tags = ['Plan'] */
  /* #swagger.parameters['body'] = {
        in: 'body',
        description: 'Plan payload',
        required: true,
        schema: {
          name: 'Pro Plan',
          price: 49.99,
          duration: '1 month',
          maxUsers: 50,
          features: ['Unlimited todos', 'Priority support']
        }
  } */
  createPlan,
);

router.get("/plans", protect, getPlans);

router.get(
  "/plans/public",
  /* #swagger.tags = ['Plan'] */
  /* #swagger.summary = 'List publicly available active plans' */
  getPublicPlans,
);

router.get(
  "/plans/:id",
  protect,
  /* #swagger.tags = ['Plan'] */
  /* #swagger.summary = 'Get plan by ID' */
  /* #swagger.parameters['id'] = {
        in: 'path',
        description: 'Plan ID',
        required: true,
        type: 'string'
  } */
  /* #swagger.responses[200] = {
        description: 'Plan fetched successfully'
  } */
  getPlanById
);

router.put(
  "/plans/:id",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  /* #swagger.tags = ['Plan'] */
  /* #swagger.summary = 'Update plan' */
  /* #swagger.parameters['id'] = {
        in: 'path',
        description: 'Plan ID',
        required: true,
        type: 'string'
  } */
  /* #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
          name: 'Gold',
          price: 499,
          duration: '30 days',
          durationDays: 30,
          maxUsers: 10,
          features: [
            'Unlimited Todos',
            'Analytics Dashboard',
            'Department Management'
          ]
        }
  } */
  updatePlan
);

router.delete(
  "/plans/:id",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  /* #swagger.tags = ['Plan'] */
  /* #swagger.summary = 'Delete plan' */
  /* #swagger.parameters['id'] = {
        in: 'path',
        description: 'Plan ID',
        required: true,
        type: 'string'
  } */
  /* #swagger.responses[200] = {
        description: 'Plan deleted successfully'
  } */
  deletePlan
);

module.exports = router;
