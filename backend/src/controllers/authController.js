import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import User from '../models/User.js';
import { generateOTP, sendOTPEmail } from '../utils/email.js';

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password, currency } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already registered' });

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  const user = await User.create({ name, email, password: hash, currency });
  const token = signToken(user._id);

  res.status(201).json({
    token,
    user: { id: user._id, name: user.name, email: user.email, currency: user.currency }
  });
}

export async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signToken(user._id);
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, currency: user.currency } });
}

export async function me(req, res) {
  const user = await User.findById(req.user.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
}

export async function updateSettings(req, res) {
  const { currency } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: { currency } },
    { new: true }
  ).select('-password');
  res.json(user);
}

export async function logout(req, res) {
  res.json({ message: 'Logged out' });
}

export async function requestPasswordChange(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Generate OTP
    const otp = generateOTP();
    
    // Set OTP expiry to 10 minutes from now
    const expiryTime = new Date(Date.now() + 10 * 60 * 1000);
    
    // Save OTP to user
    user.passwordResetOTP = otp;
    user.passwordResetExpires = expiryTime;
    await user.save();

    // Send OTP email
    await sendOTPEmail(user.email, otp, user.name);

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Request password change error:', error);
    res.status(500).json({ message: error.message || 'Failed to send OTP' });
  }
}

export async function verifyOTP(req, res) {
  try {
    const { otp } = req.body;
    const user = await User.findById(req.user.id);
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (!user.passwordResetOTP || !user.passwordResetExpires) {
      return res.status(400).json({ message: 'No OTP requested' });
    }
    
    if (new Date() > user.passwordResetExpires) {
      return res.status(400).json({ message: 'OTP expired' });
    }
    
    if (user.passwordResetOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    
    res.json({ message: 'OTP verified successfully' });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Failed to verify OTP' });
  }
}

export async function changePassword(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { otp, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (!user.passwordResetOTP || !user.passwordResetExpires) {
      return res.status(400).json({ message: 'No OTP requested' });
    }
    
    if (new Date() > user.passwordResetExpires) {
      user.passwordResetOTP = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      return res.status(400).json({ message: 'OTP expired' });
    }
    
    if (user.passwordResetOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);
    
    // Update password and clear OTP
    user.password = hash;
    user.passwordResetOTP = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Failed to change password' });
  }
}

// Public forgot password functions (no authentication required)
export async function forgotPasswordRequest(req, res) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    
    // Don't reveal if email exists or not for security
    if (!user) {
      return res.json({ message: 'If the email exists, an OTP has been sent' });
    }

    // Generate OTP
    const otp = generateOTP();
    
    // Set OTP expiry to 10 minutes from now
    const expiryTime = new Date(Date.now() + 10 * 60 * 1000);
    
    // Save OTP to user
    user.passwordResetOTP = otp;
    user.passwordResetExpires = expiryTime;
    await user.save();

    // Send OTP email
    await sendOTPEmail(user.email, otp, user.name);

    res.json({ message: 'If the email exists, an OTP has been sent' });
  } catch (error) {
    console.error('Forgot password request error:', error);
    res.status(500).json({ message: 'Failed to process request' });
  }
}

export async function resetPasswordWithOTP(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    if (!user.passwordResetOTP || !user.passwordResetExpires) {
      return res.status(400).json({ message: 'No OTP requested' });
    }
    
    if (new Date() > user.passwordResetExpires) {
      user.passwordResetOTP = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      return res.status(400).json({ message: 'OTP expired' });
    }
    
    if (user.passwordResetOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);
    
    // Update password and clear OTP
    user.password = hash;
    user.passwordResetOTP = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    
    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Failed to reset password' });
  }
}