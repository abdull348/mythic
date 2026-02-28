import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';

export function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendOtpEmail(email, otp, type) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  // Define subject and message based on type
  let subject = '';
  let text = '';

  switch (type) {
    case 'sign-up':
      subject = 'Verify Your Email Address';
      text = `Welcome to MythicGPU!\n\nYour sign-up OTP is: ${otp}\nIt will expire in 5 minutes.\n\nIf you didn't request this, please ignore this email.`;
      break;

    case 'forgot-password':
      subject = 'Your OTP for Password Reset';
      text = `You requested to reset your password.\n\nYour OTP is: ${otp}\nIt will expire in 5 minutes.\n\nIf you didn't request this, please secure your account.`;
      break;

    default:
      subject = 'Your One-Time Password';
      text = `Your OTP is: ${otp}. It will expire in 5 minutes.`;
  }

  const mailOptions = {
    // from: '"Mythic Support" <support@mythicgpu.org>',
    // to: email,
    // subject,
    // text,
    from: `"Mythic GPU Support" <${process.env.SMTP_USER}>`,
    // to: req.body.email,
    to: email,
    subject,
    text,
  };

  await transporter.sendMail(mailOptions);
}

export async function sendMerchantInviteEmail(email, signupLink) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"Mythic GPU Support" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'You Are Invited to Join Mythic!',
    text: `You have been invited to join. Please complete your setup by visiting the following link: ${signupLink}`,
    html: `
        <div style="font-family: Arial, sans-serif; font-size: 16px;">
          <h2>Mythic Invitation</h2>
          <p>You have been invited to join our platform.</p>
          <p><strong>Click the link below to complete your account setup:</strong></p>
          <a href="${signupLink}" style="color: #4F46E5;">Complete Your Account Setup</a>
          <p>If you did not request this, please ignore this email.</p>
        </div>
      `,
  };

  await transporter.sendMail(mailOptions);
}

export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  return hashedPassword;
}
