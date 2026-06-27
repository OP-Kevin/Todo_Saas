const authRoutes = require("../auth.routes");
const departmentRoutes = require("../department.routes");
const todoRoutes = require("../todo.routes");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("../../swagger-output.json");
const superAdminRoutes = require("../superAdmin.routes");
const paymentRoutes = require("../payment.routes");
const planRoutes = require("../plan.routes");

module.exports = {
  routes: function (app) {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

    app.use("/api", authRoutes);
    app.use("/api", departmentRoutes);
    app.use("/api", todoRoutes);
    app.get("/", (req, res) => {
      res.json({ message: "Todo app is running", status: "ok" });
    });
    app.use("/api", superAdminRoutes);
    app.use("/api", paymentRoutes);
    app.use("/api", planRoutes);
  },
};
