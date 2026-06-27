const { isDisposableEmail } = require("./disposableEmail");

const shouldExposeOtpInResponse = (email) => {
  if (email && isDisposableEmail(email)) {
    return true;
  }

  if (String(process.env.EXPOSE_OTP_IN_DEV || "").toLowerCase() === "false") {
    return false;
  }

  const port = String(process.env.PORT || "5000");
  if (port === "5000" || process.env.NODE_ENV !== "production") {
    return true;
  }

  return false;
};

module.exports = { shouldExposeOtpInResponse, isDisposableEmail };
