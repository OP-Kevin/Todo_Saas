const nodemailer = require("nodemailer");
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dns.setDefaultResultOrder("ipv4first");

let transporter = null;
let cachedConfigKey = "";

const getConfigKey = () =>
  [
    process.env.EMAIL_USER,
    process.env.EMAIL_HOST,
    process.env.EMAIL_PORT,
    process.env.EMAIL_SECURE,
    String(process.env.EMAIL_PASS || "").replace(/\s/g, ""),
  ].join("|");

const getTransporter = () => {
  const configKey = getConfigKey();

  if (transporter && cachedConfigKey === configKey) {
    return transporter;
  }

  transporter = null;
  cachedConfigKey = configKey;

  const user = String(process.env.EMAIL_USER || "").trim();
  const pass = String(process.env.EMAIL_PASS || "").replace(/\s/g, "");
  const host = String(process.env.EMAIL_HOST || "smtp.gmail.com").trim();
  const port = Number.parseInt(String(process.env.EMAIL_PORT || "587"), 10);
  const secure =
    String(process.env.EMAIL_SECURE || "false").toLowerCase() === "true";

  if (!user || !pass) {
    throw new Error(
      "EMAIL_USER and EMAIL_PASS must be configured in environment variables.",
    );
  }

  const useGmailService = host === "smtp.gmail.com" && !secure;

  transporter = nodemailer.createTransport(
    useGmailService
      ? {
          service: "gmail",
          auth: { user, pass },
        }
      : {
          host,
          port,
          secure,
          auth: { user, pass },
          tls: { minVersion: "TLSv1.2" },
        },
  );

  return transporter;
};

const sendMail = async (to, subject, html, text) => {
  const user = String(process.env.EMAIL_USER || "").trim();
  const fromEnv = String(process.env.EMAIL_FROM || "").trim();
  const from = fromEnv.includes("<")
    ? fromEnv
    : fromEnv || user;

  const mailOptions = {
    from,
    to,
    subject,
    html,
    text:
      text ||
      html
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
  };

  const info = await getTransporter().sendMail(mailOptions);

  if (info.rejected?.length) {
    throw new Error(`Email rejected for: ${info.rejected.join(", ")}`);
  }

  console.log("MAIL SENT:", info.messageId, "to:", to, "accepted:", info.accepted);
  return info;
};

module.exports = sendMail;
