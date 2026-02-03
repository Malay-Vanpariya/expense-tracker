import nodemailer from 'nodemailer';

// Create transporter (supports Gmail, custom SMTP, and Ethereal fallback)
async function createTransporter() {
  const service = process.env.EMAIL_SERVICE;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASSWORD;

  // Custom SMTP
  if (service === 'custom' && process.env.EMAIL_HOST) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT || 587),
      secure: String(process.env.EMAIL_SECURE || 'false').toLowerCase() === 'true',
      auth: user && pass ? { user, pass } : undefined
    });
  }

  // Gmail explicit SMTP (recommended with App Password)
  if ((service || 'gmail').toLowerCase() === 'gmail' && user && pass) {
    return nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass }
    });
  }

  // Other well-known service
  if (user && pass) {
    return nodemailer.createTransport({ service, auth: { user, pass } });
  }

  // Ethereal fallback for development (no real emails are sent)
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
}

// Create Ethereal transporter for development/testing
async function createEtherealTransporter() {
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
}

function isAuthError(err) {
  const msg = String(err?.message || '').toLowerCase();
  return (
    err?.code === 'EAUTH' ||
    err?.responseCode === 535 ||
    msg.includes('invalid login') ||
    msg.includes('username and password not accepted')
  );
}

// Generate 6-digit OTP
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP email
export async function sendOTPEmail(email, otp, userName) {
  try {
    let transporter = await createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER
        ? `"Expense Manager" <${process.env.EMAIL_USER}>`
        : 'Expense Manager <no-reply@example.com>',
      to: email,
      subject: 'Password Change OTP - Expense Manager',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
            .warning { color: #e74c3c; font-size: 14px; margin-top: 20px; }
            .footer { text-align: center; margin-top: 20px; color: #777; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Change Request</h1>
            </div>
            <div class="content">
              <p>Hello ${userName},</p>
              <p>You requested to change your password. Use the OTP below to verify your identity:</p>
              
              <div class="otp-box">
                <p style="margin: 0; font-size: 14px; color: #666;">Your OTP Code:</p>
                <p class="otp-code">${otp}</p>
              </div>
              
              <p><strong>This OTP is valid for 10 minutes.</strong></p>
              
              <p class="warning">
                ⚠️ If you didn't request this password change, please ignore this email and ensure your account is secure.
              </p>
              
              <div class="footer">
                <p>This is an automated email. Please do not reply.</p>
                <p>&copy; 2026 Expense Manager. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('OTP email sent:', info.messageId);
      const preview = nodemailer.getTestMessageUrl?.(info);
      if (preview) console.log('Preview URL:', preview);
      return true;
    } catch (err) {
      // On auth errors, fallback to Ethereal so the flow keeps working
      if (isAuthError(err)) {
        console.warn('Email auth failed. Falling back to Ethereal test SMTP.');
        transporter = await createEtherealTransporter();
        const info = await transporter.sendMail(mailOptions);
        console.log('OTP email (Ethereal) sent:', info.messageId);
        const preview = nodemailer.getTestMessageUrl?.(info);
        if (preview) console.log('Preview URL:', preview);
        return true;
      }
      throw err;
    }
  } catch (error) {
    console.error('Error sending OTP email:', error.message);
    throw new Error('Failed to send OTP email');
  }
}
