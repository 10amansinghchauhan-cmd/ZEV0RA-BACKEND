const nodemailer = require("nodemailer");
const config = require("../config/env");

/**
 * Email service (Nodemailer). All templates are centralized here.
 * If SMTP is not configured, emails are logged instead of sent (dev-safe).
 */
let transporter = null;
const getTransporter = () => {
  if (transporter) return transporter;
  if (!config.smtp.user || !config.smtp.pass) return null;
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
  return transporter;
};

const layout = (title, body) => `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#090909;color:#F5F4F0;padding:32px">
    <h1 style="font-size:22px;letter-spacing:3px;margin:0 0 8px">ZEVORA.</h1>
    <p style="color:#B8B8B8;font-size:12px;letter-spacing:2px;margin:0 0 24px">YOU IMAGINE. WE CREATE.</p>
    <h2 style="font-size:18px;margin:0 0 12px">${title}</h2>
    <div style="font-size:14px;line-height:1.6;color:#E8E7E2">${body}</div>
    <p style="margin-top:28px;font-size:12px;color:#777">© ZEVORA. This is an automated message.</p>
  </div>`;

const sendMail = async ({ to, subject, html }) => {
  const t = getTransporter();
  if (!t) {
    // eslint-disable-next-line no-console
    console.log(`[email:dev] To: ${to} | Subject: ${subject}`);
    return { dev: true };
  }
  return t.sendMail({ from: config.smtp.from, to, subject, html });
};

const emailService = {
  sendMail,
  welcome: (user) => sendMail({ to: user.email, subject: "Welcome to ZEVORA", html: layout("Welcome to ZEVORA", `<p>Hi ${user.name}, your account is ready. Verify your email to unlock checkout, the custom studio and AI credits.</p>`) }),
  verifyEmail: (user, token) => sendMail({ to: user.email, subject: "Verify your email", html: layout("Verify your email", `<p>Use this code to verify your account:</p><p style="font-size:24px;letter-spacing:4px;font-weight:bold">${token}</p><p>It expires in 24 hours.</p>`) }),
  passwordReset: (user, token) => sendMail({ to: user.email, subject: "Reset your password", html: layout("Reset your password", `<p>Use this token to reset your password (valid 15 minutes):</p><p style="font-size:18px;word-break:break-all">${token}</p>`) }),
  orderConfirmation: (user, order) => sendMail({ to: user.email, subject: `Order confirmed — ${order.orderId}`, html: layout("Order confirmed", `<p>Order <b>${order.orderId}</b> is confirmed. Total: ₹${order.total}. Design verification starts within 24 hours.</p>`) }),
  paymentConfirmation: (user, order) => sendMail({ to: user.email, subject: `Payment received — ${order.orderId}`, html: layout("Payment received", `<p>We received your payment for order <b>${order.orderId}</b>. Thank you for shopping with ZEVORA.</p>`) }),
  productionUpdate: (user, order, status) => sendMail({ to: user.email, subject: `Order update — ${order.orderId}`, html: layout("Order update", `<p>Your order <b>${order.orderId}</b> is now: <b>${status}</b>.</p>`) }),
  shipmentUpdate: (user, order, trackingId) => sendMail({ to: user.email, subject: `Your order shipped — ${order.orderId}`, html: layout("Shipped", `<p>Your order <b>${order.orderId}</b> has shipped. Tracking ID: <b>${trackingId}</b>.</p>`) }),
  deliveryConfirmation: (user, order) => sendMail({ to: user.email, subject: `Delivered — ${order.orderId}`, html: layout("Delivered", `<p>Order <b>${order.orderId}</b> has been delivered. Enjoy your ZEVORA piece.</p>`) }),
  staffTask: (staff, task) => sendMail({ to: staff.email, subject: `New task assigned: ${task.title}`, html: layout("New task", `<p>A new task was assigned to you: <b>${task.title}</b>.</p>`) }),
  staffWelcome: (staff, tempPassword) => sendMail({ to: staff.email, subject: "Your ZEVORA staff account", html: layout("Staff account created", `<p>Your ZEVORA staff account is ready. Temporary password: <b>${tempPassword}</b> — please change it after first login.</p>`) }),
};

module.exports = emailService;
