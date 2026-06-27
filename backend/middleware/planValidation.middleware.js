const validateCreatePlan = (req, res, next) => {
  const { name, price, duration, durationDays, features, maxUsers } = req.body;
  const errors = [];

  if (!name || typeof name !== "string" || !name.trim()) {
    errors.push("Name is required and must be a non-empty string.");
  }

  if (price === undefined || typeof price !== "number" || price <= 0) {
    errors.push("Price is required and must be a positive number.");
  }

  // Accept either duration (string) or durationDays (number)
  if ((duration === undefined || typeof duration !== "string" || !duration.trim()) && (durationDays === undefined || typeof durationDays !== "number" || durationDays <= 0)) {
    errors.push("Duration is required either as a non-empty string or a positive number 'durationDays'.");
  }

  if (features !== undefined) {
    if (!Array.isArray(features)) {
      errors.push("Features must be an array of strings.");
    } else if (features.some((feature) => typeof feature !== "string")) {
      errors.push("Each feature must be a string.");
    }
  }

  // Allow numeric maxUsers or sentinel -1 for unlimited. Also accept textual 'Unlimited'.
  let normalizedMax = maxUsers;
  if (typeof maxUsers === "string") {
    const t = maxUsers.trim().toLowerCase();
    if (t === "unlimited") {
      normalizedMax = -1;
    } else if (/^\d+$/.test(t)) {
      normalizedMax = parseInt(t, 10);
    }
  }

  if (
    normalizedMax === undefined ||
    typeof normalizedMax !== "number" ||
    !Number.isInteger(normalizedMax) ||
    (normalizedMax <= 0 && normalizedMax !== -1)
  ) {
    errors.push("maxUsers is required and must be a positive integer or -1 for unlimited.");
  } else {
    req.body.maxUsers = normalizedMax; // normalize for downstream handlers
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Invalid plan payload.", errors });
  }

  next();
};

module.exports = {
  validateCreatePlan,
};
