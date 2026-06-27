const express = require("express");
const todoController = require("../controllers/todo.controller");
const { protect } = require("../middleware/auth.middleware");
const { checkPlan } = require("../middleware/planMiddleware");
const { validateCreateTodo, validateUpdateTodo } = require("../middleware/todoValidation.middleware");
const router = express.Router();

router.post(
  "/create-todo",
  protect,
  checkPlan,
  validateCreateTodo,
  /* #swagger.tags = ['Todo'] */
  /* #swagger.parameters['body'] = {
        in: 'body',
        description: 'Todo payload',
        required: true,
        schema: {
          title: 'Create Dashboard UI',
          description: 'Build a modern dashboard UI',
          status: 'Pending',
          date: '2026-06-10'
        }
  } */
  todoController.createTodo,
);

router.get("/all", protect, checkPlan, todoController.getTodos);

router.put(
  "/update-todo/:id",
  protect,
  validateUpdateTodo,
  /* #swagger.tags = ['Todo'] */
  /* #swagger.parameters['body'] = {
        in: 'body',
        description: 'Todo update payload',
        required: true,
        schema: {
          title: 'Update Dashboard UI',
          description: 'Refine the dashboard UX',
          status: 'Completed',
          date: '2026-06-15'
        }
  } */
  todoController.updateTodo,
);

 
router.delete(

    "/delete-todo/:id",
 
    protect,
 
    todoController.deleteTodo
 );

 
router.get(

    "/search",
 
    protect,
 
    todoController.searchTodo
 );

router.put(

    "/update-status/:id",
 
    protect,
 
    todoController.updateTodoStatus
 );
module.exports = router;
