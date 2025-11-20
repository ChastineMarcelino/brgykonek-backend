import nodemailer from "nodemailer";
import pug from "pug";

export const emailService = {
  transporter: null as nodemailer.Transporter | null,

  initialize() {
  const host = process.env.SMTP_HOST || process.env.EMAIL_HOST;
  const port = parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || "587");
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  this.transporter = nodemailer.createTransport({
    host,
    port,
    secure: true, // REQUIRED for Gmail port 465
    auth: { user, pass },
  });

  // Optional: Debug SMTP connection
  this.transporter.verify((error, success) => {
    if (error) {
      console.error("❌ SMTP Connection Error:", error);
    } else {
      console.log("✅ SMTP Connected Successfully!");
    }
  });

  console.log(`📧 Email service initialized using: ${host}`);
}
,

  ensureTransporter() {
    if (!this.transporter) this.initialize();
    if (!this.transporter) {
      throw new Error("❌ Email transporter not initialized");
    }
    return this.transporter;
  },

  async sendOTP(email: string, otpCode: string): Promise<void> {
    if (process.env.NODE_ENV === "test") {
      console.log(`[TEST] OTP ${otpCode} sent to ${email}`);
      return;
    }

    const transporter = this.ensureTransporter();

    const template = `
doctype html
html
  head
    meta(charset="UTF-8")
    title #{subject}
  body(style="font-family: Arial; max-width:600px; margin:auto; padding:20px;")
    h2(style="text-align:center; color:#333") #{heading}
    .container(style="background:#f8f9fa; padding:20px; border-radius:8px;")
      p #{message}
      h1(style="text-align:center; color:#007bff") #{otpCode}
      p(style="font-size:14px; color:#555") This code will expire in 10 minutes.
    p(style="text-align:center; font-size:14px") #{footer}
    `;

    const html = pug.render(template, {
      subject: "Your OTP Code - BrgyKonek",
      heading: "BrgyKonek OTP Verification",
      message: "Your OTP code is:",
      otpCode,
      footer: "If you didn't request this code, ignore this email.",
    });

    const mailOptions = {
      from: process.env.SMTP_USER ?? process.env.EMAIL_USER,
      to: email,
      subject: "Your OTP Code - BrgyKonek",
      html,
    };

    await transporter.sendMail(mailOptions);
  },

  async sendPasswordResetOTP(email: string, otpCode: string) {
    if (process.env.NODE_ENV === "test") {
      console.log(`[TEST] Password Reset OTP ${otpCode} sent to ${email}`);
      return;
    }

    const transporter = this.ensureTransporter();

    const template = `
doctype html
html
  head
    meta(charset="UTF-8")
    title #{subject}
  body(style="font-family: Arial; max-width:600px; margin:auto; padding:20px;")
    h2(style="text-align:center; color:#333") #{heading}
    .container(style="background:#f8f9fa; padding:20px; border-radius:8px;")
      p #{message}
      h1(style="text-align:center; color:#007bff") #{otpCode}
      p(style="font-size:14px; color:#555") This code will expire in 10 minutes.
    p(style="text-align:center; font-size:14px") #{footer}
    `;

    const html = pug.render(template, {
      subject: "Password Reset OTP - BrgyKonek",
      heading: "BrgyKonek Password Reset",
      message: "Your password reset OTP is:",
      otpCode,
      footer: "If you didn’t request this, ignore the email.",
    });

    const mailOptions = {
      from: process.env.SMTP_USER ?? process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset OTP - BrgyKonek",
      html,
    };

    await transporter.sendMail(mailOptions);
  },
};
