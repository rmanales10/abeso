# Gemini AI Setup Guide

This guide explains how to set up and use the Gemini AI integration for organism identification.

## Prerequisites

1. **Google AI API Key**: You need a valid Google AI API key to use Gemini 2.5 Flash
2. **Environment Variables**: Set up your environment variables properly

## Setup Instructions

### 1. Get Your Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Create a new API key
4. Copy the API key

### 2. Set Environment Variables

Create a `.env.local` file in your project root:

```env
# Gemini AI Configuration
GEMINI_API_KEY=your_actual_api_key_here

# Database
DATABASE_URL="file:./dev.db"

# Next.js
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000
```

### 3. Install Dependencies

The required dependency is already installed:
```bash
npm install @google/generative-ai
```

### 4. Test the Integration

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Open your browser and go to `http://localhost:3000`

3. Enable detection and point your camera at an organism

4. When detections are found, the system will automatically:
   - Capture the image
   - Send it to Gemini AI for analysis
   - Log the organism identification results to the console

## How It Works

### Detection Flow

1. **Object Detection**: The system uses TensorFlow.js COCO-SSD model to detect objects
2. **Image Capture**: When detections are found, the system captures the current frame
3. **Gemini Analysis**: The captured image is sent to Gemini 2.5 Flash for organism identification
4. **Results**: The AI identifies the organism and provides detailed information

### Enhanced Prompt Context

The AI analysis includes specific context about the ABESO pest detection system based on actual testing data:

**1. Sensor Range Testing:**
- 50 cm (1.64 ft): Accurate detection
- 100 cm (3.28 ft): Accurate detection  
- 150 cm (4.92 ft): Slight delay
- 200 cm (6.56 ft): Reduced accuracy
- 250 cm (8.20 ft): No detection

**2. Camera Effectiveness (A4Tech PK-910H webcam):**
- 30 cm: Clear image, 95% detection accuracy
- 60 cm: Clear image, 90% detection accuracy
- 100 cm: Slightly blurred, 78% detection accuracy
- 150 cm: Blurred, 55% detection accuracy

**3. Delay Response of the Sensor:**
- Detection-to-alert time: 1.1-1.4 seconds (average 1.24 seconds)

**System Purpose**: Rice field pest monitoring and crop protection

This context helps the AI provide more accurate and relevant analysis for agricultural pest detection based on the actual performance characteristics of your system.

### Gemini AI Response

The system expects a JSON response with this structure:

```json
{
  "common_name": "Common name of the organism",
  "scientific_name": "Scientific name (if known)",
  "category": "animal | insect | arachnid | bird | fish | reptile | amphibian",
  "confidence_note": "Confidence level description",
  "key_features": [
    "Feature 1",
    "Feature 2",
    "Feature 3",
    "Feature 4",
    "Feature 5"
  ],
  "safety_note": "Safety advice about the organism"
}
```

### API Endpoints

- **POST /api/gemini/analyze**: Main analysis endpoint
- **GET /api/gemini/config**: Get current configuration
- **GET /api/gemini?action=models**: List available models

## Troubleshooting

### Common Issues

1. **"GEMINI_API_KEY environment variable is not set"**
   - Make sure you've created `.env.local` with your API key
   - Restart your development server after adding the environment variable

2. **"Gemini AI analysis failed"**
   - Check your API key is valid
   - Ensure you have sufficient quota in Google AI Studio
   - Check the console for detailed error messages

3. **No organism identification results**
   - Make sure detections are being found (bounding boxes appear)
   - Check the browser console for Gemini AI responses
   - Verify the image is being captured properly

### Debug Mode

To see detailed logs:
1. Open browser developer tools (F12)
2. Go to the Console tab
3. Look for messages starting with 🤖, 📸, or 🦎

## Features

- ✅ **Real-time Detection**: Detects objects using TensorFlow.js
- ✅ **Automatic Capture**: Captures images when detections are found
- ✅ **Organism Identification**: Uses Gemini 2.5 Flash for AI analysis
- ✅ **One-time Analysis**: Only analyzes once per detection session
- ✅ **Detailed Results**: Provides comprehensive organism information
- ✅ **Error Handling**: Graceful fallbacks for API failures

## Cost Considerations

- Gemini 2.5 Flash is cost-effective for real-time analysis
- Each detection session triggers one API call
- Monitor your usage in Google AI Studio dashboard
- Consider implementing rate limiting for production use

## Next Steps

1. **UI Integration**: Add a UI component to display organism identification results
2. **Database Storage**: Store identification results in the database
3. **Notification System**: Send alerts when specific organisms are detected
4. **Analytics**: Track detection patterns and organism types
5. **Custom Prompts**: Allow users to customize the identification prompt
