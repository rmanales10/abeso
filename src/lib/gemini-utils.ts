// Gemini AI utility functions
// This file contains helper functions for Gemini AI integration

export interface GeminiDetection {
    class: string
    confidence: number
    bbox: [number, number, number, number] // [x, y, width, height] in percentage
    description?: string
}

export interface OrganismData {
    common_name: string | null
    scientific_name: string | null
    category: 'animal' | 'insect' | 'arachnid' | 'bird' | 'fish' | 'reptile' | 'amphibian' | string
    confidence_note: string
    key_features: string[]
    safety_note: string
}

export interface GeminiAnalysisResult {
    success: boolean
    objects: GeminiDetection[]
    analysis?: {
        sceneDescription?: string
        objectsCount?: number
        dominantColors?: string[]
        textDetected?: string[]
        organismData?: OrganismData
    }
    processingTime?: number
    error?: string
}

/**
 * Analyze image with Gemini AI for organism identification
 * @param imageData - Base64 encoded image data
 * @param prompt - Custom prompt for analysis (optional)
 * @returns Promise<GeminiAnalysisResult>
 */
export async function analyzeWithGemini(
    imageData: string,
    prompt?: string
): Promise<GeminiAnalysisResult> {
    try {
        console.log('🤖 Starting Gemini AI organism identification...')

        // Import Google Generative AI
        const { GoogleGenerativeAI } = await import('@google/generative-ai')

        const apiKey = process.env.GEMINI_API_KEY
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY environment variable is not set')
        }

        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

        const defaultPrompt = prompt || `You are analyzing an image from an ABESO pest detection system. This system has the following specifications:

1. Sensor Range Testing:
- 50 cm (1.64 ft): Accurate detection
- 100 cm (3.28 ft): Accurate detection  
- 150 cm (4.92 ft): Slight delay
- 200 cm (6.56 ft): Reduced accuracy
- 250 cm (8.20 ft): No detection

2. Camera Effectiveness (A4Tech PK-910H webcam):
- 30 cm: Clear image, 95% detection accuracy
- 60 cm: Clear image, 90% detection accuracy
- 100 cm: Slightly blurred, 78% detection accuracy
- 150 cm: Blurred, 55% detection accuracy

3. Delay Response of the Sensor:
- Detection-to-alert time: 1.1-1.4 seconds (average 1.24 seconds)

System Purpose: Rice field pest monitoring and crop protection.

Identify the organism in this image considering it may be a pest affecting rice crops. Return JSON with:
{
  "common_name": "string | null",
  "scientific_name": "string | null",
  "category": "animal | insect | arachnid | bird | fish | reptile | amphibian | Base on what you see in the image",
  "confidence_note": "short string",
  "key_features": ["up to 5 short bullet strings"],
  "safety_note": "short advice"
}`

        console.log('📸 Image data length:', imageData.length)
        console.log('💬 Using organism identification prompt')

        // Convert base64 to proper format for Gemini
        const imagePart = {
            inlineData: {
                data: imageData.replace(/^data:image\/[a-z]+;base64,/, ''),
                mimeType: 'image/jpeg'
            }
        }

        const startTime = Date.now()

        const geminiResult = await model.generateContent([defaultPrompt, imagePart])
        const response = await geminiResult.response
        const text = response.text()

        const processingTime = Date.now() - startTime

        console.log('🤖 Gemini AI response received:', text.substring(0, 200) + '...')

        // Parse the JSON response
        let organismData: OrganismData
        try {
            // Extract JSON from the response (in case there's extra text)
            const jsonMatch = text.match(/\{[\s\S]*\}/)
            const jsonString = jsonMatch ? jsonMatch[0] : text
            organismData = JSON.parse(jsonString)
        } catch (parseError) {
            console.warn('⚠️ Failed to parse JSON response, using fallback:', parseError)
            organismData = {
                common_name: 'Unknown Organism',
                scientific_name: null,
                category: 'unknown',
                confidence_note: 'Unable to parse AI response',
                key_features: ['Response parsing failed'],
                safety_note: 'Unable to assess safety'
            }
        }

        const analysisResult: GeminiAnalysisResult = {
            success: true,
            objects: [],
            analysis: {
                sceneDescription: `Organism identified: ${organismData.common_name || 'Unknown'}`,
                objectsCount: 1,
                dominantColors: [],
                textDetected: [],
                organismData: organismData
            },
            processingTime: processingTime
        }

        console.log('🤖 Gemini AI organism identification completed:', organismData.common_name)
        return analysisResult

    } catch (error) {
        console.error('❌ Gemini AI organism identification error:', error)
        return {
            success: false,
            objects: [],
            error: error instanceof Error ? error.message : 'Unknown error'
        }
    }
}

/**
 * Capture image from video element
 * @param videoElement - HTML video element
 * @returns Base64 encoded image data
 */
export function captureImageFromVideo(videoElement: HTMLVideoElement): string | null {
    try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')

        if (!ctx) {
            console.error('❌ Could not get canvas context')
            return null
        }

        canvas.width = videoElement.videoWidth
        canvas.height = videoElement.videoHeight

        ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height)

        const imageData = canvas.toDataURL('image/jpeg', 0.8)
        console.log('📸 Image captured from video:', imageData.length, 'characters')

        return imageData

    } catch (error) {
        console.error('❌ Error capturing image from video:', error)
        return null
    }
}

/**
 * Capture image from image element
 * @param imageElement - HTML image element
 * @returns Base64 encoded image data
 */
export function captureImageFromImg(imageElement: HTMLImageElement): string | null {
    try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')

        if (!ctx) {
            console.error('❌ Could not get canvas context')
            return null
        }

        canvas.width = imageElement.naturalWidth
        canvas.height = imageElement.naturalHeight

        ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height)

        const imageData = canvas.toDataURL('image/jpeg', 0.8)
        console.log('📸 Image captured from img element:', imageData.length, 'characters')

        return imageData

    } catch (error) {
        console.error('❌ Error capturing image from img element:', error)
        return null
    }
}

/**
 * Create bounding box element for Gemini detections
 * @param detection - Gemini detection result
 * @param containerWidth - Container width in pixels
 * @param containerHeight - Container height in pixels
 * @returns Object with label and box elements
 */
export function createGeminiBoundingBox(
    detection: GeminiDetection,
    containerWidth: number,
    containerHeight: number
): { label: HTMLElement; box: HTMLElement } {
    // Convert percentage coordinates to pixels
    const x = (detection.bbox[0] / 100) * containerWidth
    const y = (detection.bbox[1] / 100) * containerHeight
    const width = (detection.bbox[2] / 100) * containerWidth
    const height = (detection.bbox[3] / 100) * containerHeight

    // Create label element
    const label = document.createElement('p')
    label.textContent = `${detection.class} - ${Math.round(detection.confidence * 100)}%`
    label.style.position = 'absolute'
    label.style.left = `${x}px`
    label.style.top = `${y - 18}px`
    label.style.maxWidth = `${width}px`
    label.style.backgroundColor = 'rgba(0, 0, 0, 0.8)'
    label.style.color = 'white'
    label.style.padding = '3px 8px'
    label.style.borderRadius = '6px'
    label.style.fontSize = '13px'
    label.style.fontWeight = 'bold'
    label.style.zIndex = '10'
    label.style.border = '1px solid rgba(255, 255, 255, 0.3)'

    // Create bounding box element
    const box = document.createElement('div')
    box.style.position = 'absolute'
    box.style.left = `${x}px`
    box.style.top = `${y}px`
    box.style.width = `${width}px`
    box.style.height = `${height}px`
    box.style.border = '4px solid #8b5cf6' // Purple color for Gemini detections
    box.style.borderRadius = '8px'
    box.style.zIndex = '10'
    box.style.boxShadow = '0 0 15px rgba(139, 92, 246, 0.6)'
    box.style.background = 'rgba(139, 92, 246, 0.15)'
    box.setAttribute('data-bounding-box', 'true')
    box.setAttribute('data-ai-type', 'gemini')

    return { label, box }
}

/**
 * Test Gemini AI API connection
 * @returns Promise<boolean>
 */
export async function testGeminiConnection(): Promise<boolean> {
    try {
        const response = await fetch('/api/gemini?action=status')
        const result = await response.json()

        console.log('🤖 Gemini API test result:', result)
        return result.success === true

    } catch (error) {
        console.error('❌ Gemini API connection test failed:', error)
        return false
    }
}

/**
 * Get available Gemini models
 * @returns Promise<Array>
 */
export async function getGeminiModels(): Promise<any[]> {
    try {
        const response = await fetch('/api/gemini?action=models')
        const result = await response.json()

        if (result.success) {
            return result.models || []
        }

        return []

    } catch (error) {
        console.error('❌ Failed to get Gemini models:', error)
        return []
    }
}
