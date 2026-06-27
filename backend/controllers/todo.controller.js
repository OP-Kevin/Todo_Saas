const Todo = require("../models/Todo");
const User = require("../models/User");
const STATUS = require("../utils/enums/status");
const Department = require("../models/Department");
const ROLES = require("../utils/enums/roles");

const createTodo = async (req, res) => {
  try {
    const { title, description, status, date, departmentId } = req.body;

    const normalizedStatus = status?.toLowerCase().trim();

    const todoDepartment = departmentId || req.user.department;
    if (!todoDepartment) {
      return res.status(400).json({
        message: "A department is required to create a todo.",
      });
    }

    const todo = await Todo.create({
      title,
      description,
      status:normalizedStatus,
      date: date ? new Date(date) : undefined,
      user: req.user._id,
      department: todoDepartment,
    });

    await todo.populate([
      { path: "user", select: "name email" },
      { path: "department", select: "name" },
    ]);
    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
const getTodos = async (req, res) => {
  try {
    const { userId, userEmail, limit } = req.query;
    const requestedLimit = Number(limit);
    const sanitizedLimit = Number.isInteger(requestedLimit) && requestedLimit > 0 ? requestedLimit : undefined;
    const sortByDateDesc = { createdAt: -1 };

    const buildTodoQuery = (query = {}) => {
      let todoQuery = Todo.find(query).sort(sortByDateDesc);
      if (sanitizedLimit) {
        todoQuery = todoQuery.limit(sanitizedLimit);
      }
      return todoQuery
        .populate("user", "name email")
        .populate("department", "name");
    };

    if (userId || userEmail) {
      let query = {};
      if (userId) {
        query.user = userId;
      } else {
        const normalizedEmail = String(userEmail || "").toLowerCase();
        const targetUser = await User.findOne({ email: normalizedEmail });
        if (!targetUser) {
          return res.json([]);
        }
        query.user = targetUser._id;
      }

      const targetUserId = String(query.user);
      const requesterId = String(req.user._id);
      const requesterEmail = String(req.user.email || "").toLowerCase();
      const matchedByEmail = userEmail && requesterEmail === String(userEmail || "").toLowerCase();

      if (
        req.user.role !== ROLES.SUPER_ADMIN &&
        requesterId !== targetUserId &&
        !matchedByEmail
      ) {
        return res.status(403).json({ message: "Unauthorized to view this data." });
      }

      const todos = await buildTodoQuery(query);

      return res.json(todos);
    }

    if (req.user.role === ROLES.SUPER_ADMIN) {
      const todos = await buildTodoQuery({});

      console.log("Todos count for super admin", todos.length);
      return res.json(todos);
    }

    let departmentId = null;

    if (req.user.role === ROLES.ADMIN) {
      const department = await Department.findOne({
        admins: req.user._id,
      });

      console.log("Department found for admin", department ? department._id : null);

      if (!department) {
        return res.status(404).json({
          message: "Admin department not found",
        });
      }

      departmentId = department._id;
    } else {
      departmentId = req.user.department?._id || req.user.department;
    }

    if (!departmentId) {
      return res.status(400).json({
        message: "A department is required to fetch todos.",
      });
    }

    const todos = await buildTodoQuery({
      department: departmentId,
    });

    console.log("Todos count", todos.length);

    res.json(todos);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};
// const getTodos = async (req, res) => {
//   try {
//     console.log("===============");
//     console.log("REQ.USER =", req.user);
//     console.log("REQ.USER.DEPARTMENT =", req.user?.department);
//     console.log("===============");

//     const todos = await Todo.find({
//       department: req.user.department,
//     })
//       .populate("user", "name email")
//       .populate("department", "name");

//     res.json(todos);
//   } catch (error) {
//     console.log("GET TODOS ERROR =>", error);
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// };

const updateTodo = async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    if (req.body.title !== undefined) {
      todo.title = req.body.title || todo.title;
    }

    if (req.body.description !== undefined) {
      todo.description = req.body.description;
    }

    if (req.body.status !== undefined) {
      todo.status = req.body.status;
    }

    if (req.body.date !== undefined) {
      todo.date = req.body.date ? new Date(req.body.date) : undefined;
    }

    await todo.save();

    res.json({
      success: true,
      message: "Todo updated",
      todo,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    await todo.deleteOne();

    res.json({
      success: true,

      message: "Todo deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const searchTodo = async (req, res) => {
  try {
    const keyword = req.query.keyword;

    const todos = await Todo.find({
      title: {
        $regex: keyword,

        $options: "i",
      },
    })
      .populate("user", "name email")
      .populate("department", "name");

    res.json({
      success: true,

      todos,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const updateTodoStatus = async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    todo.status = req.body.status;

    await todo.save();

    res.json({
      success: true,

      message: "Todo status updated",

      todo,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createTodo,

  getTodos,

  updateTodo,

  deleteTodo,

  searchTodo,
  updateTodoStatus,
};
