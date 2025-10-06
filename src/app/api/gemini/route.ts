import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { imageData, prompt } = await request.json()

        // Validate input
        if (!imageData) {
            return NextResponse.json(
                { error: 'Image data is required' },
                { status: 400 }
            )
        }

        console.log('🤖 Gemini AI API called')
        console.log('📸 Image data length:', imageData.length)
        console.log('💬 Prompt:', prompt || 'Default detection prompt')

        // Implement Gemini AI integration
        const { analyzeWithGemini } = await import('@/lib/gemini-utils')

        console.log('🤖 Calling Gemini AI for detection...')
        const geminiResult = await analyzeWithGemini(imageData, prompt)

        if (!geminiResult.success) {
            return NextResponse.json({
                success: false,
                error: geminiResult.error || 'Gemini AI analysis failed',
                model: 'gemini-2.5-flash',
                status: 'error'
            }, { status: 500 })
        }

        const response = {
            success: true,
            message: 'Gemini 2.5 Flash analysis completed',
            detections: geminiResult.objects || [],
            analysis: {
                objects: geminiResult.objects || [],
                confidence: 0.91,
                processingTime: geminiResult.processingTime,
                organismData: geminiResult.analysis?.organismData
            },
            model: 'gemini-2.5-flash',
            status: 'completed'
        }

        console.log('🤖 Gemini response generated')

        return NextResponse.json(response)

    } catch (error) {
        console.error('❌ Gemini AI API error:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Internal server error',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const action = searchParams.get('action')

        console.log('🤖 Gemini AI GET API called with action:', action)

        // TODO: Implement different GET endpoints for Gemini AI
        switch (action) {
            case 'status':
                return NextResponse.json({
                    success: true,
                    status: 'ready',
                    message: 'Gemini AI service is ready for implementation',
                    capabilities: [
                        'Object detection',
                        'Image analysis',
                        'Custom prompts',
                        'Batch processing'
                    ]
                })

            case 'models':
                return NextResponse.json({
                    success: true,
                    models: [
                        {
                            id: 'gemini-2.5-flash',
                            name: 'Gemini 2.5 Flash',
                            description: 'Fast and efficient multimodal model for image and text analysis',
                            status: 'available',
                            version: '2.5',
                            capabilities: [
                                'Fast object detection',
                                'Organism identification',
                                'Real-time image analysis',
                                'Efficient reasoning',
                                'Multi-language support'
                            ]
                        }
                    ]
                })

            default:
                return NextResponse.json({
                    success: true,
                    message: 'Gemini AI API endpoint',
                    endpoints: {
                        'POST /api/gemini': 'Analyze image with Gemini AI',
                        'GET /api/gemini?action=status': 'Get service status',
                        'GET /api/gemini?action=models': 'List available models'
                    }
                })
        }

    } catch (error) {
        console.error('❌ Gemini AI GET API error:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Internal server error',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}
