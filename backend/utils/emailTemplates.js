const verificationOtpEmail = (name, otp) => ({
  subject: `Your Todo API verification code: ${otp}`,
  html: `
    <div style="font-family:Arial,sans-serif;padding:30px;background:#f5f7fb;">
      <div style="max-width:600px;margin:auto;background:white;border-radius:14px;padding:24px;">
        <h1 style="color:#111827;">Verify Your Email</h1>
        <p>Hello ${name},</p>
        <p>Your verification code is:</p>
        <div style="margin:20px 0;padding:20px;background:#eef2ff;text-align:center;border-radius:10px;">
          <h2 style="font-size:30px;letter-spacing:5px;color:#4338ca;margin:0;">${otp}</h2>
        </div>
        <p>This code expires in 10 minutes.</p>
        <p>If you did not create this account, please ignore this email.</p>
      </div>
    </div>
  `,
  text: `Hello ${name},\n\nYour Todo API verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you did not create this account, please ignore this email.`,
});

const forgotPasswordOtpEmail = (name, otp) => ({
  subject: `Your Todo API password reset code: ${otp}`,
  html: `
    <div style="font-family:Arial,sans-serif;padding:40px;background:#f4f4f4;">
      <div style="max-width:600px;margin:auto;background:white;padding:40px;border-radius:10px;">
        <h1>Reset Password</h1>
        <p>Hello ${name},</p>
        <p>Your password reset code is:</p>
        <h2 style="font-size:28px;letter-spacing:4px;">${otp}</h2>
        <p>This code expires in 10 minutes.</p>
      </div>
    </div>
  `,
  text: `Hello ${name},\n\nYour Todo API password reset code is: ${otp}\n\nThis code expires in 10 minutes.`,
});

module.exports = {
  verificationOtpEmail,
  forgotPasswordOtpEmail,
};
