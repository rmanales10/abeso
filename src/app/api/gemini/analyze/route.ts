import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { imageData, prompt, options } = await request.json()

        // Validate input
        if (!imageData) {
            return NextResponse.json(
                { error: 'Image data is required' },
                { status: 400 }
            )
        }

        console.log('🤖 Gemini Analyze API called')
        console.log('📸 Image data length:', imageData.length)
        console.log('💬 Prompt:', prompt || 'Default analysis prompt')
        console.log('⚙️ Options:', options || 'No options provided')

        // Implement actual Gemini AI analysis
        const { analyzeWithGemini } = await import('@/lib/gemini-utils')

        console.log('🤖 Calling Gemini AI for analysis...')
        const geminiResult = await analyzeWithGemini(imageData, prompt)

        if (!geminiResult.success) {
            return NextResponse.json({
                success: false,
                error: geminiResult.error || 'Gemini AI analysis failed',
                model: 'gemini-2.5-flash',
                version: '2.5'
            }, { status: 500 })
        }

        const analysis = {
            success: true,
            detections: geminiResult.objects || [],
            analysis: {
                sceneDescription: geminiResult.analysis?.sceneDescription || 'Analysis completed',
                objectsCount: geminiResult.analysis?.objectsCount || 0,
                dominantColors: geminiResult.analysis?.dominantColors || [],
                textDetected: geminiResult.analysis?.textDetected || [],
                confidence: 0.91,
                organismData: geminiResult.analysis?.organismData
            },
            processingTime: geminiResult.processingTime,
            model: 'gemini-2.5-flash',
            version: '2.5',
            status: 'completed'
        }

        console.log('🤖 Gemini analysis completed:', analysis.detections.length, 'objects detected')

        return NextResponse.json(analysis)

    } catch (error) {
        console.error('❌ Gemini Analyze API error:', error)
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
        const test = searchParams.get('test')

        if (test === 'true') {
            // Return a test analysis
            const testAnalysis = {
                success: true,
                detections: [
                    {
                        class: 'test_object',
                        confidence: 0.99,
                        bbox: [25, 25, 50, 50],
                        description: 'Test detection for Gemini 2.5 Flash'
                    }
                ],
                analysis: {
                    sceneDescription: 'Test scene for Gemini 2.5 Flash validation',
                    objectsCount: 1,
                    confidence: 0.99
                },
                processingTime: 50,
                model: 'gemini-2.5-flash',
                version: '2.5',
                status: 'test_mode'
            }

            return NextResponse.json(testAnalysis)
        }

        return NextResponse.json({
            success: true,
            message: 'Gemini Analyze API endpoint',
            usage: {
                'POST /api/gemini/analyze': 'Analyze image with Gemini AI',
                'GET /api/gemini/analyze?test=true': 'Get test analysis'
            },
            parameters: {
                imageData: 'Base64 encoded image (required)',
                prompt: 'Custom analysis prompt (optional)',
                options: 'Analysis options object (optional)'
            }
        })

    } catch (error) {
        console.error('❌ Gemini Analyze GET API error:', error)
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
