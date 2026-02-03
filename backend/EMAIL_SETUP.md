# Email Configuration Guide for Password Change Feature

## Setup Instructions

To enable the password change feature with OTP email verification, you need to configure email settings in your `.env` file.

### Gmail Setup (Recommended for Development)

1. **Enable 2-Factor Authentication** on your Gmail account
   - Go to: https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select app: "Mail"
   - Select device: "Other" (custom name)
   - Copy the generated 16-character password

3. **Update `.env` file** in the backend folder:
   ```env
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-16-character-app-passwordEMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-character-app-passwordEMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-character-app-password
   ```

### Alternative Email Services

#### SendGrid
```env
EMAIL_SERVICE=SendGrid
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
```

#### Outlook/Hotmail
```env
EMAIL_SERVICE=hotmail
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
```

#### Custom SMTP
```env
EMAIL_SERVICE=custom
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your-email@example.com
EMAIL_PASSWORD=your-password
```

### Testing

1. Update your `.env` file with valid credentials
2. Restart the backend server
3. Navigate to Settings > Change Password
4. Request OTP - check your email
5. Enter OTP and new password

### Security Notes

- Never commit `.env` file to version control
- Use app-specific passwords, not your main account password
- For production, use professional email services (SendGrid, AWS SES, etc.)
- Implement rate limiting for OTP requests in production

### Troubleshooting

**Error: "Failed to send OTP email"**
- Check your email credentials in `.env`
- Ensure 2FA is enabled and app password is correct
- Check if Gmail allows "less secure app access" (if not using app password)

**OTP not received**
- Check spam/junk folder
- Verify EMAIL_USER is correct in `.env`
- Check console logs for detailed error messages

**OTP expired**
- OTP is valid for 10 minutes only
- Request a new OTP if expired
