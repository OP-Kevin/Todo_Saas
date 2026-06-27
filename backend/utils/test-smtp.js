const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const sendMail = require("./sendMail");

(async () => {
  try {
    console.log("ENV EMAIL_USER=", process.env.EMAIL_USER);
    console.log("ENV EMAIL_HOST=", process.env.EMAIL_HOST);
    console.log("ENV EMAIL_PORT=", process.env.EMAIL_PORT);
    console.log("ENV EMAIL_SECURE=", process.env.EMAIL_SECURE);

    const to = process.env.EMAIL_USER;
    const info = await sendMail(
      to,
      "SMTP test from Todo backend",
      "<p>This is a test email from your Todo backend. If you receive it, SMTP is working.</p>",
      "This is a test email from your Todo backend. If you receive it, SMTP is working.",
    );

    console.log("SMTP test passed:", info.messageId);
    process.exit(0);
  } catch (err) {
    console.error("SMTP test failed:");
    console.error(err);
    process.exit(1);
  }
})();
