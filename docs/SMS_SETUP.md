# SMS Notification Setup Guide

This guide explains how to set up SMS notifications using Semaphore API for organism identification results.

## Overview

When the system detects organisms using Gemini AI, it automatically sends SMS notifications to configured recipients with:
- Organism identification details
- Detection timestamp
- System information
- 160 character limit compliance

## Prerequisites

1. **Semaphore API Account**: You need a Semaphore account and API key
2. **Environment Variables**: Configure your SMS settings
3. **Phone Numbers**: Valid phone numbers for recipients

## Setup Instructions

### 1. Get Semaphore API Key

1. Go to [Semaphore.co](https://semaphore.co/)
2. Sign up for an account
3. Go to your dashboard and get your API key
4. Note your sender name (or use default "ABESO")

### 2. Set Environment Variables

Add these to your `.env.local` file:

```env
# SMS Configuration
SMS_API_KEY=your_semaphore_api_key_here
SMS_SENDER_NAME=ABESO

# Existing variables
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000
```

**Important Notes:**
- Use your actual Semaphore API key for `SMS_API_KEY`
- `SMS_SENDER_NAME` will appear as the sender (default: "ABESO")
- Phone numbers should include country code (e.g., +639123456789 for Philippines)

### 3. Configure SMS Recipients

1. Start your development server: `npm run dev`
2. Go to the admin panel: `http://localhost:3000/admin`
3. Navigate to **SMS Recipients** tab
4. Add phone numbers that should receive notifications
5. Toggle recipients on/off as needed

### 4. Test SMS Configuration

You can test the SMS connection using the API directly:

```bash
curl -X GET http://localhost:3000/api/send-organism-sms
```

Expected response:
```json
{
  "success": true,
  "message": "SMS connection successful",
  "connected": true
}
```

## How It Works

### Detection Flow

1. **Object Detection**: System detects objects using TensorFlow.js
2. **Gemini Analysis**: When detections are found, image is sent to Gemini AI
3. **Organism Identification**: AI identifies the organism and provides details
4. **SMS Notification**: System automatically sends SMS to all active recipients

### SMS Message Format

SMS messages are optimized for 160 character limit:

**Full Message (if under 160 chars):**
```
🦎 ABESO Rice Field Alert
House Sparrow detected
Category: bird
Time: Dec 15, 2:30 PM
Confidence: High confidence identification
```

**Shortened Message (if over 160 chars):**
```
🦎 ABESO Alert
House Sparrow detected
Time: Dec 15, 2:30 PM
Confidence: High confidence
```

**Very Short Message (fallback):**
```
🦎 ABESO Alert: House Sparrow detected at Dec 15, 2:30 PM
```

### SMS Recipients Management

**Adding Recipients:**
1. Go to Admin → SMS Recipients
2. Click "Add SMS Recipient"
3. Enter phone number (with country code) and name
4. Recipient is automatically activated

**Phone Number Format:**
- Include country code: `+639123456789`
- No spaces or special characters
- Example for Philippines: `+639123456789`

**Managing Recipients:**
- Toggle recipients on/off using the switch
- Delete recipients using the delete button
- View recipient status in the dashboard

## API Integration

### Semaphore API Endpoint

**URL:** `https://api.semaphore.co/api/v4/messages`

**Method:** POST

**Parameters:**
- `apikey`: Your Semaphore API key
- `number`: Recipient phone number (with country code)
- `message`: SMS message (max 160 characters)
- `sendername`: Sender name (from environment variable)

**Example Request:**
```json
{
  "apikey": "your_api_key_here",
  "number": "+639123456789",
  "message": "🦎 ABESO Alert: House Sparrow detected at Dec 15, 2:30 PM",
  "sendername": "ABESO"
}
```

## Troubleshooting

### Common Issues

**1. "SMS_API_KEY environment variable is not set"**
- Verify your API key is set in `.env.local`
- Restart your development server after adding the environment variable

**2. "SMS connection failed"**
- Check your Semaphore API key is valid
- Verify your account has sufficient credits
- Check that phone numbers include country code

**3. No SMS being sent**
- Check that SMS recipients are active in admin panel
- Verify phone numbers are in correct format (+country code)
- Check browser console for error messages
- Ensure organism detection is working

**4. Message too long errors**
- The system automatically truncates messages to fit 160 character limit
- Check console logs to see the actual message being sent

### Debug Mode

To see detailed SMS logs:
1. Open browser developer tools (F12)
2. Go to Console tab
3. Look for messages starting with 📱, 🦎, or ❌

### Testing SMS Connection

Test the SMS API connection:

```bash
# Test connection
curl -X GET http://localhost:3000/api/send-organism-sms

# Test with actual message (replace with real data)
curl -X POST http://localhost:3000/api/send-organism-sms \
  -H "Content-Type: application/json" \
  -d '{
    "organismData": {
      "common_name": "Test Bird",
      "scientific_name": "Testus birdus",
      "category": "bird",
      "confidence_note": "Test confidence",
      "key_features": ["Test feature"],
      "safety_note": "Test safety"
    },
    "detectionTime": "2024-01-01T12:00:00.000Z"
  }'
```

## Cost Considerations

- Semaphore charges per SMS sent
- Check your Semaphore dashboard for current rates
- Monitor usage to avoid unexpected charges
- Consider implementing rate limiting for production use

## Security Considerations

### API Key Security
- Never commit API keys to version control
- Use environment variables for all sensitive data
- Regularly rotate API keys for security

### Phone Number Privacy
- Phone numbers are stored in the database
- Only send to trusted recipients
- Consider data retention policies

## Production Deployment

### Environment Variables
Set these in your production environment:
```env
SMS_API_KEY=your_production_api_key
SMS_SENDER_NAME=ABESO
```

### Database Configuration
- SMS recipients are stored in the database
- Ensure database is properly configured
- Consider backup strategies for recipient data

### Monitoring
- Monitor SMS sending success rates
- Set up alerts for SMS failures
- Track detection and notification patterns

## Features

- ✅ **Automatic Notifications**: Sends SMS when organisms are detected
- ✅ **160 Character Limit**: Optimized message formatting
- ✅ **Recipient Management**: Easy admin interface for managing recipients
- ✅ **Semaphore Integration**: Uses Semaphore API for reliable delivery
- ✅ **Error Handling**: Graceful fallbacks for SMS failures
- ✅ **Testing Tools**: Built-in connection testing
- ✅ **Security**: Uses environment variables for API keys

## Message Examples

### Short Detection
```
🦎 ABESO Rice Field Alert
Brown Planthopper detected
Category: insect
Time: Dec 15, 2:30 PM
Confidence: High confidence
```

### Long Detection (Auto-truncated)
```
🦎 ABESO Alert
Very Long Organism Name detected
Time: Dec 15, 2:30 PM
Confidence: High
```

### Fallback Message
```
🦎 ABESO Alert: Bird detected at Dec 15, 2:30 PM
```

## Next Steps

1. **Message Templates**: Create custom SMS message templates
2. **Delivery Reports**: Add delivery status tracking
3. **Bulk Operations**: Add bulk recipient management
4. **Analytics**: Track SMS delivery and engagement
5. **Scheduling**: Add notification scheduling and frequency controls

