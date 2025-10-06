import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
    try {
        const { organismData, imageBase64, detectionTime } = await request.json()

        console.log('💾 Saving analysis result to database...')
        console.log('🦎 Organism data:', organismData)
        console.log('📸 Image size:', imageBase64?.length || 0, 'characters')
        console.log('⏰ Detection time:', detectionTime)

        // Validate required fields
        if (!organismData || !detectionTime) {
            return NextResponse.json({
                success: false,
                error: 'Missing required fields: organismData and detectionTime are required'
            }, { status: 400 })
        }

        // Save analysis result to database
        const analysisResult = await prisma.detectionHistory.create({
            data: {
                commonName: organismData.common_name || null,
                scientificName: organismData.scientific_name || null,
                category: organismData.category || null,
                confidenceNote: organismData.confidence_note || null,
                keyFeatures: organismData.key_features || null,
                safetyNote: organismData.safety_note || null,
                imageBase64: imageBase64 || null,
                hint: `Analysis completed at ${new Date(detectionTime).toLocaleString()}`,
                timestamp: new Date(detectionTime)
            }
        })

        console.log('✅ Analysis result saved to database:', analysisResult.id)

        return NextResponse.json({
            success: true,
            message: 'Analysis result saved successfully',
            analysisId: analysisResult.id,
            timestamp: analysisResult.timestamp
        })

    } catch (error) {
        console.error('❌ Error saving analysis result:', error)
        return NextResponse.json({
            success: false,
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const limit = parseInt(searchParams.get('limit') || '10')
        const offset = parseInt(searchParams.get('offset') || '0')

        console.log('📊 Fetching analysis history...', { limit, offset })

        // Get analysis history from database
        const analysisHistory = await prisma.detectionHistory.findMany({
            orderBy: { timestamp: 'desc' },
            take: limit,
            skip: offset,
            select: {
                id: true,
                timestamp: true,
                commonName: true,
                scientificName: true,
                category: true,
                confidenceNote: true,
                keyFeatures: true,
                safetyNote: true,
                hint: true,
                // Don't include imageBase64 in list view for performance
            }
        })

        // Get total count for pagination
        const totalCount = await prisma.detectionHistory.count()

        console.log(`✅ Fetched ${analysisHistory.length} analysis results (${totalCount} total)`)

        return NextResponse.json({
            success: true,
            data: analysisHistory,
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount
            }
        })

    } catch (error) {
        console.error('❌ Error fetching analysis history:', error)
        return NextResponse.json({
            success: false,
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}
