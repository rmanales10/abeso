# Email Notification Setup Guide

This guide explains how to set up Gmail email notifications for organism identification results.

## Overview

When the system detects organisms using Gemini AI, it automatically sends detailed email notifications to configured recipients with:
- Organism identification details
- Detection timestamp
- System information
- Attached image (optional)

## Prerequisites

1. **Gmail Account**: You need a Gmail account to send emails
2. **App Password**: Gmail requires an App Password for SMTP authentication
3. **Environment Variables**: Configure your email settings

## Setup Instructions

### 1. Create Gmail App Password

1. Go to your [Google Account settings](https://myaccount.google.com/)
2. Navigate to **Security** → **2-Step Verification** (enable if not already)
3. Go to **Security** → **App passwords**
4. Select **Mail** and **Other (Custom name)**
5. Enter "ABESO Pest Detection" as the app name
6. Copy the 16-character app password (e.g., `abcd efgh ijkl mnop`)

### 2. Set Environment Variables

Create a `.env.local` file in your project root:

```env
# Gmail SMTP Configuration
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password

# Database
DATABASE_URL="file:./dev.db"

# Next.js
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000
```

**Important Notes:**
- Use your Gmail address for `GMAIL_USER`
- Use the 16-character App Password for `GMAIL_APP_PASSWORD` (not your regular password)
- Remove spaces from the App Password when copying

### 3. Configure Email Recipients

1. Start your development server: `npm run dev`
2. Go to the admin panel: `http://localhost:3000/admin`
3. Navigate to **Email Recipients** tab
4. Add email addresses that should receive notifications
5. Toggle recipients on/off as needed

### 4. Test Email Configuration

1. In the admin panel, go to **Email Config** tab
2. Enter your Gmail credentials
3. Click **Test Connection** to verify settings
4. You should see a success message if configured correctly

## How It Works

### Detection Flow

1. **Object Detection**: System detects objects using TensorFlow.js
2. **Gemini Analysis**: When detections are found, image is sent to Gemini AI
3. **Organism Identification**: AI identifies the organism and provides details
4. **Email Notification**: System automatically sends email to all active recipients

### Email Content

Each email includes:

**Header:**
- ABESO Pest Detection Alert
- Organism common name
- Detection timestamp

**Organism Details:**
- Common name and scientific name
- Category (animal, insect, etc.)
- Confidence level
- Key identifying features
- Safety notes

**System Information:**
- Detection time
- Camera specifications
- Detection range information

**Attachments:**
- Captured image showing the detected organism

### Email Recipients Management

**Adding Recipients:**
1. Go to Admin → Email Recipients
2. Click "Add Email Recipient"
3. Enter email address and name
4. Recipient is automatically activated

**Managing Recipients:**
- Toggle recipients on/off using the switch
- Delete recipients using the delete button
- View recipient status in the dashboard

## Troubleshooting

### Common Issues

**1. "Authentication failed" error**
- Verify your Gmail App Password is correct
- Ensure 2-Step Verification is enabled
- Check that you're using App Password, not regular password

**2. "Connection refused" error**
- Verify Gmail credentials in environment variables
- Check that `.env.local` file exists and is properly formatted
- Restart your development server after changing environment variables

**3. No emails being sent**
- Check that email recipients are active in admin panel
- Verify Gmail credentials are correct
- Check browser console for error messages
- Ensure organism detection is working (bounding boxes appear)

**4. Emails going to spam**
- Add the sender email to your contacts
- Check Gmail's spam folder
- Consider using a dedicated email address for notifications

### Debug Mode

To see detailed email logs:
1. Open browser developer tools (F12)
2. Go to Console tab
3. Look for messages starting with 📧, 🦎, or ❌

### Testing Email Connection

You can test the email connection using the API directly:

```bash
curl -X GET http://localhost:3000/api/send-organism-email
```

Expected response:
```json
{
  "success": true,
  "message": "Email connection successful",
  "connected": true
}
```

## Security Considerations

### Gmail App Password
- Never commit App Passwords to version control
- Use environment variables for all sensitive data
- Regularly rotate App Passwords for security

### Email Content
- Emails contain sensitive detection data
- Only send to trusted recipients
- Consider data retention policies

### Rate Limiting
- Gmail has sending limits (500 emails/day for free accounts)
- Consider implementing rate limiting for production use
- Monitor email sending patterns

## Production Deployment

### Environment Variables
Set these in your production environment:
```env
GMAIL_USER=your-production-email@gmail.com
GMAIL_APP_PASSWORD=your-production-app-password
```

### Database Configuration
- Email recipients are stored in the database
- Ensure database is properly configured
- Consider backup strategies for recipient data

### Monitoring
- Monitor email sending success rates
- Set up alerts for email failures
- Track detection and notification patterns

## Features

- ✅ **Automatic Notifications**: Sends emails when organisms are detected
- ✅ **Rich Content**: Detailed organism information and images
- ✅ **Recipient Management**: Easy admin interface for managing recipients
- ✅ **Gmail Integration**: Uses Gmail SMTP for reliable delivery
- ✅ **Error Handling**: Graceful fallbacks for email failures
- ✅ **Testing Tools**: Built-in connection testing
- ✅ **Security**: Uses App Passwords for authentication

## Next Steps

1. **Custom Templates**: Create custom email templates
2. **SMS Integration**: Add SMS notifications alongside email
3. **Webhook Support**: Add webhook notifications for external systems
4. **Analytics**: Track notification delivery and engagement
5. **Scheduling**: Add notification scheduling and frequency controls
