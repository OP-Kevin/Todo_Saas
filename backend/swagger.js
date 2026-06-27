const swaggerAutogen = require("swagger-autogen")();
const fs = require("fs");

const doc = {
  info: {
    title: "Role-Based Todo Backend API",
    version: "1.0.0",
    description:
      "REST API for authentication, departments, todos, plans, payments, and super-admin operations.",
  },
  host: process.env.SWAGGER_HOST || "todo-rolebase-backend.onrender.com",
  schemes: [process.env.SWAGGER_SCHEME || "https"],
  basePath: "/api",
  tags: [
    { name: "Auth", description: "Registration, login, email verification" },
    { name: "Department", description: "Department and employee management" },
    { name: "Todo", description: "Todo CRUD (requires active plan)" },
    { name: "SuperAdmin", description: "Super admin user role management" },
    { name: "Payment", description: "Razorpay orders and plan activation" },
    { name: "Plan", description: "Subscription plan management" },
  ],
  securityDefinitions: {
    bearerAuth: {
      type: "apiKey",
      name: "Authorization",
      in: "header",
      description: "JWT token. Format: Bearer {token}",
    },
  },
  definitions: {
    PlanCreate: {
      name: "Pro Plan",
      price: 49.99,
      duration: "1 month",
      maxUsers: 50,
      features: ["Unlimited todos", "Priority support"],
    },
    PlanResponse: {
      _id: "605c5f4a8f1b2c0017b1c8ad",
      name: "Pro Plan",
      price: 49.99,
      duration: "1 month",
      maxUsers: 50,
      features: ["Unlimited todos", "Priority support"],
      createdAt: "2026-06-01T12:34:56.789Z",
      updatedAt: "2026-06-01T12:34:56.789Z",
    },
    TodoCreate: {
      title: "Create Dashboard UI",
      description: "Build a modern dashboard UI",
      status: "Pending",
      date: "2026-06-10",
      departmentId: "605c5f4a8f1b2c0017b1c8ac",
    },
    TodoUpdate: {
      title: "Update Dashboard UI",
      description: "Refine the dashboard UX",
      status: "Completed",
      date: "2026-06-15",
    },
    TodoResponse: {
      _id: "605c5f4a8f1b2c0017b1c8ab",
      title: "Create Dashboard UI",
      description: "Build a modern dashboard UI",
      status: "Pending",
      date: "2026-06-10T00:00:00.000Z",
      user: {
        _id: "605c5f4a8f1b2c0017b1c8aa",
        name: "Kevin Prajapati",
        email: "kevin@example.com",
      },
      department: { _id: "605c5f4a8f1b2c0017b1c8ac", name: "Development" },
      createdAt: "2026-06-01T12:34:56.789Z",
      updatedAt: "2026-06-01T12:34:56.789Z",
    },
    PaymentCreateOrder: {
      planId: "605c5f4a8f1b2c0017b1c8ad",
    },
    PaymentVerify: {
      planId: "605c5f4a8f1b2c0017b1c8ad",
      razorpay_order_id: "order_DBJOWzybf0sJbb",
      razorpay_payment_id: "pay_DBJOWzybf0sJbb",
      razorpay_signature: "example_signature_value",
    },
    PaymentResponse: {
      success: true,
      orderId: "order_DBJOWzybf0sJbb",
      amount: 499.0,
      currency: "INR",
      key: "rzp_test_xxx",
      transactionId: "TXN-20260612-123456",
    },
  },
};

const outputFile = "./swagger-output.json";

const routes = [
  "./routes/auth.routes.js",
  "./routes/department.routes.js",
  "./routes/todo.routes.js",
  "./routes/superAdmin.routes.js",
  "./routes/payment.routes.js",
  "./routes/plan.routes.js",
];

const pathGroups = {
  Auth: {
    paths: [
      "/register",
      "/me",
      "/verify-email/{token}",
      "/login",
      "/health",
      "/admin",
      "/verify-otp",
      "/resend-otp",
      "/forgot-password",
      "/reset-password",
    ],
    public: [
      "/register",
      "/login",
      "/health",
      "/verify-email/{token}",
      "/verify-otp",
      "/resend-otp",
      "/forgot-password",
      "/reset-password",
    ],
    summaries: {
      "/register": "Register a new user",
      "/me": "Get current logged-in user",
      "/verify-email/{token}": "Verify email address",
      "/login": "Login user",
      "/health": "Health check",
      "/admin": "Admin-only route",
      "/verify-otp": "Verify OTP",
      "/resend-otp": "Resend OTP",
      "/forgot-password": "Forgot password",
      "/reset-password": "Reset password",
    },
  },
  Department: {
    paths: [
      "/create-department",
      "/create-departmant",
      "/assign-admin",
      "/add-employee",
      "/departments",
    ],
    summaries: {
      "/create-department": "Create a department",
      "/create-departmant": "Create a department (legacy alias)",
      "/assign-admin": "Assign admin to a department",
      "/add-employee": "Add employee to a department",
      "/departments": "List all departments",
    },
  },
  Todo: {
    paths: [
      "/create-todo",
      "/all",
      "/update-todo/{id}",
      "/delete-todo/{id}",
      "/search",
      "/update-status/{id}",
    ],
    summaries: {
      "/create-todo": "Create a todo",
      "/all": "Get all todos for user department",
      "/update-todo/{id}": "Update a todo",
      "/delete-todo/{id}": "Delete a todo",
      "/search": "Search a todo",
      "/update-status/{id}": "Update todo status",
    },
  },
  SuperAdmin: {
    paths: ["/update-user", "/users", "/analytics/summary"],
    summaries: {
      "/update-user": "Update user role and department",
      "/users": "List all users",
      "/analytics/summary": "Get analytics summary",
    },
  },
  Payment: {
    paths: [
      "/payments/create-order",
      "/payments/verify",
      "/payments",
      "/payments/my-department",
      "/payments/{id}",
    ],
    summaries: {
      "/payments/create-order": "Create Razorpay order",
      "/payments/verify": "Verify Razorpay payment",
      "/payments": "List payments",
      "/payments/my-department": "List payments for current admin department",
      "/payments/{id}": "Get payment by ID",
    },
  },
 Plan: {
    paths: ["/create-plan", "/plans", "/plans/public", "/plans/{id}"],
    public: ["/plans/public"],
    summaries: {
      "/create-plan": "Create a subscription plan",
      "/plans": "List available subscription plans",
      "/plans/public": "List publicly available active plans",
      "/plans/{id}": "Get, Update or Delete a plan by ID",
    },
  },

};

function applyGroups(spec) {
  // Helper to convert a group path (which may include {params}) into a regex
  const pathToRegex = (groupPath) => {
    // escape regex chars except braces
    const escaped = groupPath.replace(/([.+?^=!:${}()|[\]\/\\])/g, "\\$1");
    // replace braces sections like {id} with a segment matcher
    const regexStr = escaped.replace(/\{[^}]+\}/g, "[^/]+");
    return new RegExp(regexStr + "$");
  };

  for (const [tag, group] of Object.entries(pathGroups)) {
    const publicPaths = new Set(group.public || []);

    for (const groupPath of group.paths) {
      const matcher = pathToRegex(groupPath);

      // Find all matching spec paths (handles prefixes like /api, /auth, etc.)
      const matchingSpecPaths = Object.keys(spec.paths).filter(
        (p) => matcher.test(p) || p === groupPath,
      );
      if (matchingSpecPaths.length === 0) continue;

      for (const specPath of matchingSpecPaths) {
        const pathItem = spec.paths[specPath];
        if (!pathItem) continue;

        for (const [method, operation] of Object.entries(pathItem)) {
          if (!operation || typeof operation !== "object") continue;

          operation.tags = [tag];

          if (group.summaries?.[groupPath]) {
            operation.summary = group.summaries[groupPath];
          }

          if (!publicPaths.has(groupPath)) {
            operation.security = [{ bearerAuth: [] }];
          }
        }
      }
    }
  }

  return spec;
}

swaggerAutogen(outputFile, routes, doc).then(() => {
  const spec = JSON.parse(fs.readFileSync(outputFile, "utf8"));
  fs.writeFileSync(outputFile, JSON.stringify(applyGroups(spec), null, 2));
});
