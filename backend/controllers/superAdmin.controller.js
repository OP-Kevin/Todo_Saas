const User = require("../models/User");
const Department = require("../models/Department");
const Todo = require("../models/Todo");
const ROLES = require("../utils/enums/roles");
const sendMail = require("../utils/sendMail");

const updateUserRole = async (req, res) => {
  try {
    const { userId, role, departmentId } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const oldDepartmentId = user.department ? user.department.toString() : null;

    let normalizedRole = role;
    if (typeof role === "string") {
      const lowerRole = role.toLowerCase();
      if (lowerRole === "admin") normalizedRole = ROLES.ADMIN;
      else if (lowerRole === "superadmin" || lowerRole === "super admin")
        normalizedRole = ROLES.SUPER_ADMIN;
      else if (lowerRole === "user") normalizedRole = ROLES.USER;
      else if (!Number.isNaN(Number(role))) normalizedRole = Number(role);
    }

    const isAdminRole = normalizedRole === ROLES.ADMIN;

    let targetDepartment = null;
    if (departmentId) {
      targetDepartment = await Department.findById(departmentId);
      if (!targetDepartment) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }
    }

    console.log("User before save", JSON.stringify(user, null, 2));

    user.role = normalizedRole;
    if (departmentId) {
      user.department = departmentId;
      console.log("Assigned departmentId", departmentId);
    }

    await user.save();

    console.log("User after save", JSON.stringify(user, null, 2));

    if (departmentId) {
      await Department.findByIdAndUpdate(departmentId, { $addToSet: { users: userId } });

      if (isAdminRole) {
        await Department.findByIdAndUpdate(departmentId, { $addToSet: { admins: userId } });
      } else {
        await Department.findByIdAndUpdate(departmentId, { $pull: { admins: userId } });
      }

      if (oldDepartmentId && oldDepartmentId !== departmentId) {
        await Department.findByIdAndUpdate(oldDepartmentId, {
          $pull: { users: userId, admins: userId },
        });
      }
    } else if (oldDepartmentId) {
      if (isAdminRole) {
        await Department.findByIdAndUpdate(oldDepartmentId, { $addToSet: { admins: userId } });
      } else {
        await Department.findByIdAndUpdate(oldDepartmentId, { $pull: { admins: userId } });
      }
    }

    if (isAdminRole) {
      const updatedUserForMail = await User.findById(userId).populate("department", "name");
      const departmentName = updatedUserForMail?.department?.name || "your department";
      try {
        await sendMail(
          updatedUserForMail.email,
          "Admin Access Granted",
          `
            <div style="font-family:Arial,sans-serif;padding:40px;background:#f5f7fb;">
              <div style="max-width:620px;margin:auto;background:white;border-radius:12px;padding:30px;">
                <h2>Hello ${updatedUserForMail.name},</h2>
                <p>Your account has been granted <strong>Admin Access</strong> for ${departmentName}.</p>
                <p>You can now access the organization dashboard and manage employees and tasks.</p>
              </div>
            </div>
          `,
        );
      } catch (emailError) {
        console.error("Admin notification email failed", emailError);
      }
    }

    const updatedUser = await User.findById(userId).populate("department", "name isPlanActive planType planExpireDate");
    res.json({
      success: true,
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUsers = async (req, res) => {
  try {
    const requesterRole = req.user && req.user.role;
    const requesterDept = req.user && req.user.department;

    let query = {};
    let users = [];
    let totalUsers = 0;
    let activeUsers = 0;
    let inactiveUsers = 0;

    // SUPER_ADMIN: can see all users
    if (requesterRole === ROLES.SUPER_ADMIN) {
      users = await User.find(query).select("-password").populate("department", "name");
      totalUsers = await User.countDocuments(query);
      activeUsers = await User.countDocuments({ ...query, isEmailVerified: true });
      inactiveUsers = totalUsers - activeUsers;

      return res.json({
        success: true,
        totalUsers,
        activeUsers,
        inactiveUsers,
        users,
      });
    }

    // ADMIN: can see only users from their department
    if (requesterRole === ROLES.ADMIN) {
      if (!requesterDept) {
        return res.status(400).json({ success: false, message: "Admin has no department assigned" });
      }

      // Always use req.user.department from JWT, never trust request parameters
      const deptId = requesterDept._id ? requesterDept._id : requesterDept;
      query = { department: deptId };

      users = await User.find(query).select("-password").populate("department", "name");
      totalUsers = await User.countDocuments(query);
      activeUsers = await User.countDocuments({ ...query, isEmailVerified: true });
      inactiveUsers = totalUsers - activeUsers;

      return res.json({
        success: true,
        totalUsers,
        activeUsers,
        inactiveUsers,
        users,
      });
    }

    // Any other role: access denied
    return res.status(403).json({ success: false, message: "Access denied" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAnalyticsSummary = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const activeUsers = await User.countDocuments({ isEmailVerified: true });
    const inactiveUsers = totalUsers - activeUsers;

    const totalDepartments = await Department.countDocuments({});
    const activeDepartments = await Department.find({ isPlanActive: true });
    const activePlansCount = activeDepartments.length;

    let estimatedRevenue = 0;
    activeDepartments.forEach((dept) => {
      if (dept.planType === "Pro") {
        estimatedRevenue += 29;
      } else if (dept.planType === "Enterprise") {
        estimatedRevenue += 99;
      } else if (dept.planType === "Starter") {
        estimatedRevenue += 9;
      } else if (dept.planType) {
        estimatedRevenue += 29;
      }
    });

    // Build dynamic growth points for the last 6 months
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = month.toLocaleString("default", { month: "short" });
      months.push({
        key: `${month.getFullYear()}-${month.getMonth() + 1}`,
        month: monthKey,
        revenue: 0,
        users: 0,
      });
    }

    const usersGrowth = await User.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
          },
        },
      },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
    ]);

    const usersGrowthMap = new Map();
    usersGrowth.forEach((item) => {
      usersGrowthMap.set(`${item._id.year}-${item._id.month}`, item.count);
    });

    const departmentRevenuePoints = await Department.aggregate([
      {
        $match: {
          isPlanActive: true,
          planType: { $in: ["Starter", "Pro", "Enterprise"] },
          updatedAt: {
            $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
          },
        },
      },
      {
        $project: {
          planType: 1,
          year: { $year: "$updatedAt" },
          month: { $month: "$updatedAt" },
        },
      },
      {
        $group: {
          _id: { year: "$year", month: "$month", planType: "$planType" },
          count: { $sum: 1 },
        },
      },
    ]);

    const revenueGrowthMap = new Map();
    departmentRevenuePoints.forEach((item) => {
      const key = `${item._id.year}-${item._id.month}`;
      let planPrice = 29;
      if (item._id.planType === "Enterprise") planPrice = 99;
      else if (item._id.planType === "Starter") planPrice = 9;
      revenueGrowthMap.set(key, (revenueGrowthMap.get(key) || 0) + planPrice * item.count);
    });

    const revenueGrowth = months.map((row) => ({
      month: row.month,
      revenue: revenueGrowthMap.get(row.key) || 0,
    }));

    const usersGrowthPoints = months.map((row) => ({
      month: row.month,
      users: usersGrowthMap.get(row.key) || 0,
    }));

    // Build recent activity from latest events in users, departments, todos
    const latestUsers = await User.find({})
      .sort({ createdAt: -1 })
      .limit(3)
      .select("name createdAt");

    const latestDepartments = await Department.find({})
      .sort({ createdAt: -1 })
      .limit(2)
      .select("name createdAt");

    const latestTodos = await Todo.find({})
      .sort({ updatedAt: -1 })
      .limit(3)
      .select("title status updatedAt createdAt");

    const recentEvents = [];

    latestUsers.forEach((user) => {
      recentEvents.push({
        label: "New user registered",
        time: user.createdAt ? user.createdAt.toISOString() : new Date().toISOString(),
      });
    });

    latestDepartments.forEach((dept) => {
      recentEvents.push({
        label: "New department created",
        time: dept.createdAt ? dept.createdAt.toISOString() : new Date().toISOString(),
      });
    });

    latestTodos.forEach((todo) => {
      const label = todo.status?.toLowerCase() === "completed" ? "Todo completed" : "New todo created";
      recentEvents.push({
        label,
        time: (todo.updatedAt || todo.createdAt || new Date()).toISOString(),
      });
    });

    recentEvents.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    const recentActivity = recentEvents.slice(0, 5).map((event) => ({
      label: event.label,
      time: event.time,
    }));

    res.json({
      success: true,
      summary: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalDepartments,
        activePlansCount,
        estimatedRevenue,
        totalTodos: await Todo.countDocuments({}),
      },
      revenueGrowth,
      usersGrowth: usersGrowthPoints,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  updateUserRole,
  getUsers,
  getAnalyticsSummary,
};
