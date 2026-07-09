const nodeMailer = require("nodemailer");


const createTransporter = () =>
  nodeMailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL, pass: process.env.PASSWORD },
  });


const wrapHtml = (bodyContent) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Starbucks</title>
</head>
<body style="margin:0;padding:0;background:#f2f0eb;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f2f0eb;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:560px;width:100%;">

          <!-- ── Header ── -->
          <tr>
            <td style="background:#1e3932;padding:32px 40px;text-align:center;">
              <table cellpadding="0" cellspacing="0" style="margin:0 auto 16px;">
                <tr>
                  <td style="background:#ffffff;border-radius:50%;width:64px;height:64px;text-align:center;vertical-align:middle;">
                    <span style="font-size:32px;line-height:64px;">☕</span>
                  </td>
                </tr>
              </table>
              <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:0.5px;">Starbucks</p>
              <p style="margin:4px 0 0;color:rgba(255,255,255,0.65);font-size:12px;letter-spacing:1.5px;text-transform:uppercase;">India</p>
            </td>
          </tr>

          <!-- ── Body ── -->
          <tr>
            <td style="padding:36px 40px;">
              ${bodyContent}
            </td>
          </tr>

          <!-- ── Footer ── -->
          <tr>
            <td style="background:#f2f0eb;padding:20px 40px;text-align:center;border-top:1px solid #e5e2db;">
              <p style="margin:0;color:#888;font-size:11px;line-height:1.6;">
                © ${new Date().getFullYear()} Starbucks Coffee Company. All rights reserved.<br/>
                FSSAI Lic. No. 10019022003801
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;


const otpTemplate = (otp, isNewUser) => wrapHtml(`
  <h2 style="margin:0 0 8px;color:#1e3932;font-size:22px;font-weight:700;">
    ${isNewUser ? "Welcome to Starbucks! 🎉" : "Welcome Back! ☕"}
  </h2>
  <p style="margin:0 0 28px;color:#555;font-size:14px;line-height:1.6;">
    ${isNewUser
      ? "You're one step away from joining the Starbucks family. Use the OTP below to verify your email."
      : "Use the OTP below to securely log in to your Starbucks account."}
  </p>

  <!-- OTP Box -->
  <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:28px;">
    <tr>
      <td align="center">
        <table cellpadding="0" cellspacing="0"
          style="background:#1e3932;border-radius:12px;padding:24px 48px;">
          <tr>
            <td align="center">
              <p style="margin:0 0 6px;color:rgba(255,255,255,0.7);font-size:11px;letter-spacing:2px;text-transform:uppercase;">Your One-Time Password</p>
              <p style="margin:0;color:#ffffff;font-size:40px;font-weight:800;letter-spacing:10px;">${otp}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- Timer note -->
  <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:28px;">
    <tr>
      <td align="center"
        style="background:#fff8e7;border:1px solid #f5d87a;border-radius:8px;padding:12px 20px;">
        <p style="margin:0;color:#7a5c00;font-size:13px;">
          ⏱ This OTP is valid for <strong>10 minutes</strong>
        </p>
      </td>
    </tr>
  </table>

  <p style="margin:0 0 6px;color:#888;font-size:12px;line-height:1.6;">
    If you didn't request this OTP, you can safely ignore this email.
    <strong>Never share your OTP with anyone.</strong>
  </p>
`);


const orderTemplate = ({ userName, token, items, subtotal, tax, total, date }) => wrapHtml(`
  <!-- Greeting -->
  <h2 style="margin:0 0 4px;color:#1e3932;font-size:22px;font-weight:700;">Order Confirmed! 🎉</h2>
  <p style="margin:0 0 24px;color:#555;font-size:14px;">
    Hey <strong>${userName}</strong>, your order has been placed successfully.
    Show the token below at the counter.
  </p>

  <!-- Token -->
  <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:28px;">
    <tr>
      <td align="center">
        <table cellpadding="0" cellspacing="0"
          style="background:#1e3932;border-radius:12px;padding:20px 48px;">
          <tr>
            <td align="center">
              <p style="margin:0 0 4px;color:rgba(255,255,255,0.65);font-size:11px;letter-spacing:2px;text-transform:uppercase;">Your Table Token</p>
              <p style="margin:0;color:#ffffff;font-size:36px;font-weight:800;letter-spacing:6px;">${token}</p>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.5);font-size:11px;">Show this at the counter</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- Order date -->
  <p style="margin:0 0 16px;color:#888;font-size:12px;">📅 Order placed on: <strong style="color:#444;">${date}</strong></p>

  <!-- Items table -->
  <table cellpadding="0" cellspacing="0" width="100%"
    style="border:1px solid #e5e2db;border-radius:10px;overflow:hidden;margin-bottom:20px;">
    <tr style="background:#1e3932;">
      <td style="padding:10px 16px;color:#fff;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Item</td>
      <td style="padding:10px 16px;color:#fff;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;text-align:center;">Qty</td>
      <td style="padding:10px 16px;color:#fff;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;text-align:right;">Price</td>
    </tr>
    ${items.map((item, i) => `
    <tr style="background:${i % 2 === 0 ? "#ffffff" : "#f9f8f6"};">
      <td style="padding:12px 16px;color:#333;font-size:13px;">${item.name}</td>
      <td style="padding:12px 16px;color:#555;font-size:13px;text-align:center;">×${item.qty}</td>
      <td style="padding:12px 16px;color:#333;font-size:13px;font-weight:600;text-align:right;">₹ ${item.total}</td>
    </tr>`).join("")}
  </table>

  <!-- Bill summary -->
  <table cellpadding="0" cellspacing="0" width="100%"
    style="background:#f2f0eb;border-radius:10px;padding:16px 20px;margin-bottom:24px;">
    <tr>
      <td style="padding:5px 0;color:#666;font-size:13px;">Sub Total</td>
      <td style="padding:5px 0;color:#333;font-size:13px;text-align:right;">₹ ${subtotal}</td>
    </tr>
    <tr>
      <td style="padding:5px 0;color:#666;font-size:13px;">Taxes (5%)</td>
      <td style="padding:5px 0;color:#333;font-size:13px;text-align:right;">₹ ${tax}</td>
    </tr>
    <tr>
      <td colspan="2" style="padding:10px 0 0;">
        <table cellpadding="0" cellspacing="0" width="100%"
          style="border-top:2px solid #1e3932;padding-top:10px;">
          <tr>
            <td style="padding-top:10px;color:#1e3932;font-size:15px;font-weight:800;letter-spacing:1px;text-transform:uppercase;">Total</td>
            <td style="padding-top:10px;color:#1e3932;font-size:15px;font-weight:800;text-align:right;">₹ ${total}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- Thank you note -->
  <table cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center"
        style="background:#e8f5e9;border:1px solid #a5d6a7;border-radius:8px;padding:14px 20px;">
        <p style="margin:0;color:#2e7d32;font-size:13px;font-weight:600;">
          ☕ Thank you for choosing Starbucks, ${userName}!
        </p>
        <p style="margin:4px 0 0;color:#388e3c;font-size:12px;">
          We're crafting your order with love. See you soon!
        </p>
      </td>
    </tr>
  </table>
`);


const sendMail = (to, subject, textOrHtml, html = null) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: `"Starbucks India" <${process.env.EMAIL}>`,
    to,
    subject,
    ...(html
      ? { text: textOrHtml, html }
      : { text: textOrHtml }
    ),
  };
  return transporter.sendMail(mailOptions);
};


const sendOtpMail = (to, otp, isNewUser = false) => {
  const transporter = createTransporter();
  return transporter.sendMail({
    from:    `"Starbucks India" <${process.env.EMAIL}>`,
    to,
    subject: isNewUser ? "Welcome to Starbucks — Verify your email" : "Your Starbucks Login OTP",
    text:    `Your Starbucks OTP is: ${otp}. Valid for 10 minutes. Do not share.`,
    html:    otpTemplate(otp, isNewUser),
  });
};


const sendOrderMail = (to, data) => {
  const transporter = createTransporter();
  return transporter.sendMail({
    from:    `"Starbucks India" <${process.env.EMAIL}>`,
    to,
    subject: `Order Confirmed ✅ — Token ${data.token}`,
    text:    `Order placed! Token: ${data.token}. Total: ₹${data.total}. Thank you!`,
    html:    orderTemplate(data),
  });
};



const STATUS_META = {
  preparing: {
    subject:  (token) => `☕ Your order ${token} is being prepared!`,
    emoji:    "👨‍🍳",
    headline: "We're on it!",
    color:    "#1565C0",
    bgColor:  "#E3F2FD",
    borderColor: "#90CAF9",
    message:  (name, token) =>
      `Hey <strong>${name}</strong>, great news! Our baristas have started preparing your order. It won't be long now — sit back and relax! ☕`,
    note:     "Your order is being crafted with care.",
  },
  ready: {
    subject:  (token) => `✅ Your order ${token} is ready for pickup!`,
    emoji:    "🎉",
    headline: "Order Ready!",
    color:    "#1e3932",
    bgColor:  "#E8F5E9",
    borderColor: "#A5D6A7",
    message:  (name, token) =>
      `Hey <strong>${name}</strong>, your order is ready! Please show your token at the counter to collect your order.`,
    note:     "Please collect your order at the counter.",
  },
  completed: {
    subject:  (token) => `🌟 Order ${token} completed — Thank you!`,
    emoji:    "🌟",
    headline: "Order Completed!",
    color:    "#4A4A4A",
    bgColor:  "#F5F5F5",
    borderColor: "#E0E0E0",
    message:  (name) =>
      `Hey <strong>${name}</strong>, your order has been completed. We hope you enjoyed your Starbucks experience! See you again soon. ☕`,
    note:     "Thank you for choosing Starbucks!",
  },
  cancelled: {
    subject:  (token) => `❌ Order ${token} has been cancelled`,
    emoji:    "😔",
    headline: "Order Cancelled",
    color:    "#C62828",
    bgColor:  "#FFEBEE",
    borderColor: "#EF9A9A",
    message:  (name, token) =>
      `Hey <strong>${name}</strong>, unfortunately your order <strong>${token}</strong> has been cancelled. We apologize for the inconvenience. Please visit us again or contact our support.`,
    note:     "We're sorry for the inconvenience.",
  },
};

const statusUpdateTemplate = ({ userName, token, status, items, total }) => {
  const meta = STATUS_META[status];
  if (!meta) return null;

  return wrapHtml(`
    <!-- Status icon + headline -->
    <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:24px;">
      <tr>
        <td align="center">
          <div style="font-size:48px;line-height:1;margin-bottom:12px;">${meta.emoji}</div>
          <h2 style="margin:0 0 8px;color:${meta.color};font-size:24px;font-weight:800;">${meta.headline}</h2>
          <p style="margin:0;color:#555;font-size:14px;line-height:1.6;">${meta.message(userName, token)}</p>
        </td>
      </tr>
    </table>

    <!-- Token box -->
    <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:24px;">
      <tr>
        <td align="center">
          <table cellpadding="0" cellspacing="0"
            style="background:#1e3932;border-radius:12px;padding:16px 40px;">
            <tr>
              <td align="center">
                <p style="margin:0 0 4px;color:rgba(255,255,255,0.6);font-size:11px;letter-spacing:2px;text-transform:uppercase;">Order Token</p>
                <p style="margin:0;color:#ffffff;font-size:32px;font-weight:800;letter-spacing:6px;">${token}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Items summary -->
    <table cellpadding="0" cellspacing="0" width="100%"
      style="border:1px solid #e5e2db;border-radius:10px;overflow:hidden;margin-bottom:20px;">
      <tr style="background:#1e3932;">
        <td style="padding:10px 16px;color:#fff;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Item</td>
        <td style="padding:10px 16px;color:#fff;font-size:12px;font-weight:600;text-align:center;text-transform:uppercase;">Qty</td>
        <td style="padding:10px 16px;color:#fff;font-size:12px;font-weight:600;text-align:right;text-transform:uppercase;">Price</td>
      </tr>
      ${items.map((item, i) => `
      <tr style="background:${i % 2 === 0 ? "#ffffff" : "#f9f8f6"};">
        <td style="padding:11px 16px;color:#333;font-size:13px;">${item.name}</td>
        <td style="padding:11px 16px;color:#555;font-size:13px;text-align:center;">×${item.qty}</td>
        <td style="padding:11px 16px;color:#333;font-size:13px;font-weight:600;text-align:right;">₹ ${(item.price * item.qty).toFixed(2)}</td>
      </tr>`).join("")}
      <tr style="background:#f2f0eb;">
        <td colspan="2" style="padding:12px 16px;color:#1e3932;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:1px;">Total</td>
        <td style="padding:12px 16px;color:#1e3932;font-size:14px;font-weight:800;text-align:right;">₹ ${Number(total).toFixed(2)}</td>
      </tr>
    </table>

    <!-- Status note -->
    <table cellpadding="0" cellspacing="0" width="100%">
      <tr>
        <td align="center"
          style="background:${meta.bgColor};border:1px solid ${meta.borderColor};border-radius:8px;padding:14px 20px;">
          <p style="margin:0;color:${meta.color};font-size:13px;font-weight:600;">
            ${meta.note}
          </p>
        </td>
      </tr>
    </table>
  `);
};


const sendStatusMail = (to, data) => {
  const meta = STATUS_META[data.status];
  if (!meta) return Promise.resolve();

  const html = statusUpdateTemplate(data);
  const transporter = createTransporter();
  return transporter.sendMail({
    from:    `"Starbucks India" <${process.env.EMAIL}>`,
    to,
    subject: meta.subject(data.token),
    text:    `Your order ${data.token} status: ${data.status}. Total: ₹${data.total}`,
    html,
  });
};

module.exports = { sendMail, sendOtpMail, sendOrderMail, sendStatusMail };
