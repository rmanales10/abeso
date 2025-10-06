# Gemini AI API Documentation

This document describes the Gemini AI API endpoints that have been created for future implementation.

## Overview

The Gemini AI API provides endpoints for integrating Google's latest Gemini 2.5 Flash model for fast and efficient object detection, organism identification, and image analysis. Currently, all endpoints return mock responses and are ready for implementation.

## API Endpoints

### 1. Main Gemini API
**Endpoint:** `POST /api/gemini`
**Description:** Main endpoint for Gemini AI analysis
**Request Body:**
```json
{
  "imageData": "base64_encoded_image",
  "prompt": "Custom analysis prompt (optional)"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Gemini 2.5 Flash API endpoint ready for implementation",
  "detections": [],
  "analysis": {
    "objects": [],
    "confidence": 0,
    "processingTime": 0
  },
  "model": "gemini-2.5-flash",
  "status": "not_implemented"
}
```

### 2. Gemini Status
**Endpoint:** `GET /api/gemini?action=status`
**Description:** Get Gemini AI service status
**Response:**
```json
{
  "success": true,
  "status": "ready",
  "message": "Gemini AI service is ready for implementation",
  "capabilities": [
    "Object detection",
    "Image analysis",
    "Custom prompts",
    "Batch processing"
  ]
}
```

### 3. Available Models
**Endpoint:** `GET /api/gemini?action=models`
**Description:** List available Gemini models
**Response:**
```json
{
  "success": true,
  "models": [
    {
      "id": "gemini-2.5-flash",
      "name": "Gemini 2.5 Flash",
      "description": "Fast and efficient multimodal model for image and text analysis",
      "status": "available",
      "version": "2.5",
      "capabilities": [
        "Fast object detection",
        "Organism identification",
        "Real-time image analysis",
        "Efficient reasoning",
        "Multi-language support"
      ]
    }
  ]
}
```

### 4. Analyze Endpoint
**Endpoint:** `POST /api/gemini/analyze`
**Description:** Dedicated analysis endpoint
**Request Body:**
```json
{
  "imageData": "base64_encoded_image",
  "prompt": "Custom analysis prompt (optional)",
  "options": {
    "maxDetections": 10,
    "confidenceThreshold": 0.5
  }
}
```

### 5. Configuration Management
**Endpoint:** `GET /api/gemini/config`
**Description:** Get Gemini AI configuration
**Query Parameters:**
- `includeKey=true` - Include API key in response (default: hidden)

**Endpoint:** `PUT /api/gemini/config`
**Description:** Update Gemini AI configuration
**Request Body:**
```json
{
  "apiKey": "your_gemini_api_key",
  "model": "gemini-2.5-flash",
  "temperature": 0.1,
  "maxTokens": 8192
}
```

**Endpoint:** `POST /api/gemini/config`
**Description:** Perform configuration actions
**Request Body:**
```json
{
  "action": "test_connection" // or "validate_key" or "reset_config"
}
```

## Utility Functions

The `src/lib/gemini-utils.ts` file provides utility functions:

### `analyzeWithGemini(imageData, prompt?)`
Main function for analyzing images with Gemini AI.

### `captureImageFromVideo(videoElement)`
Capture image from HTML video element.

### `captureImageFromImg(imageElement)`
Capture image from HTML image element.

### `createGeminiBoundingBox(detection, containerWidth, containerHeight)`
Create bounding box elements for Gemini detections.

### `testGeminiConnection()`
Test connection to Gemini AI API.

### `getGeminiModels()`
Get list of available Gemini models.

## Implementation Status

- ✅ **API Structure**: All endpoints created
- ✅ **Mock Responses**: Working mock responses
- ✅ **Error Handling**: Comprehensive error handling
- ✅ **TypeScript Types**: Full type definitions
- ✅ **Utility Functions**: Helper functions ready
- ❌ **Actual Integration**: Not yet implemented
- ❌ **API Key Management**: Environment variable setup needed
- ❌ **Real Analysis**: Mock responses only

## Next Steps for Implementation

1. **Set up Gemini API Key**:
   ```bash
   # Add to .env file
   GEMINI_API_KEY=your_actual_api_key_here
   ```

2. **Install Gemini SDK**:
   ```bash
   npm install @google/generative-ai
   ```

3. **Implement Real Analysis**:
   - Replace mock responses with actual Gemini API calls
   - Add proper error handling for API failures
   - Implement retry logic and rate limiting

4. **Add Configuration UI**:
   - Create admin panel for Gemini settings
   - Add API key management
   - Add model selection

5. **Integration with Detection System**:
   - Add Gemini as detection method option
   - Integrate with existing bounding box system
   - Add performance comparison

## Environment Variables

```env
# Required for actual implementation
GEMINI_API_KEY=your_gemini_api_key_here

# Optional configuration
GEMINI_MODEL=gemini-2.5-flash
GEMINI_MAX_TOKENS=8192
GEMINI_TEMPERATURE=0.1
```

## Testing

You can test the API endpoints using curl or any HTTP client:

```bash
# Test status
curl http://localhost:3000/api/gemini?action=status

# Test analysis (mock)
curl -X POST http://localhost:3000/api/gemini/analyze \
  -H "Content-Type: application/json" \
  -d '{"imageData": "data:image/jpeg;base64,/9j/4AAQ..."}'

# Test configuration
curl http://localhost:3000/api/gemini/config
```

## Notes

- All endpoints currently return mock responses
- No actual Gemini API calls are made
- Ready for implementation when needed
- Full TypeScript support included
- Comprehensive error handling in place
