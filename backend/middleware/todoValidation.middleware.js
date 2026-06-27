const STATUS = require("../utils/enums/status");

const isValidDate = (value) => {
  if (value === undefined || value === null) return true;
  if (typeof value === "string" && !value.trim()) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
};

const validateCreateTodo = (req, res, next) => {
  if (req.body.status) {
    req.body.status = req.body.status.toLowerCase().trim();
  }
  const { title, description, status, date } = req.body;
  const errors = [];

  if (!title || typeof title !== "string" || !title.trim()) {
    errors.push("Title is required and must be a non-empty string.");
  }

  if (description !== undefined && typeof description !== "string") {
    errors.push("Description must be a string.");
  }

  if (
    status !== undefined &&
    ![STATUS.PENDING, STATUS.COMPLETED].includes(status)
  ) {
    errors.push(
      `Status must be one of: ${STATUS.PENDING}, ${STATUS.COMPLETED}.`,
    );
  }

  if (date !== undefined && date !== null && !isValidDate(date)) {
    errors.push("Date must be a valid ISO date string or timestamp.");
  }

  if (errors.length > 0) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid todo payload.", errors });
  }

  next();
};

const validateUpdateTodo = (req, res, next) => {
  if (req.body.status) {
    req.body.status = req.body.status.toLowerCase().trim();
  }
  const { title, description, status, date } = req.body;
  const errors = [];

  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    errors.push("Title must be a non-empty string when provided.");
  }

  if (description !== undefined && typeof description !== "string") {
    errors.push("Description must be a string when provided.");
  }

  if (
    status !== undefined &&
    ![STATUS.PENDING, STATUS.COMPLETED].includes(status)
  ) {
    errors.push(
      `Status must be one of: ${STATUS.PENDING}, ${STATUS.COMPLETED}.`,
    );
  }

  if (date !== undefined && date !== null && !isValidDate(date)) {
    errors.push("Date must be a valid ISO date string or timestamp.");
  }

  if (errors.length > 0) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid todo payload.", errors });
  }

  next();
};

module.exports = {
  validateCreateTodo,
  validateUpdateTodo,
};
