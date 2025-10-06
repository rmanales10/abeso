import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        // Get or create default settings
        let settings = await prisma.systemConfig.findFirst()

        if (!settings) {
            // Create default settings if none exist
            settings = await prisma.systemConfig.create({
                data: {
                    analysisDelaySettings: {
                        preAnalysisDelay: 30, // 30 seconds before analysis
                        postAnalysisDelay: 30 // 30 seconds after analysis
                    }
                }
            })
        }

        return NextResponse.json(settings)
    } catch (error) {
        console.error('Error fetching settings:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json()
        const { analysisDelaySettings } = body

        console.log('📝 Updating settings with:', { analysisDelaySettings })

        // Get existing settings or create new ones
        let settings = await prisma.systemConfig.findFirst()

        if (!settings) {
            // Create if doesn't exist
            settings = await prisma.systemConfig.create({
                data: {
                    analysisDelaySettings: analysisDelaySettings || {
                        preAnalysisDelay: 30,
                        postAnalysisDelay: 30
                    }
                }
            })
        } else {
            // Update existing
            const updateData: any = {}
            if (analysisDelaySettings !== undefined) {
                updateData.analysisDelaySettings = analysisDelaySettings
            }

            settings = await prisma.systemConfig.update({
                where: { id: settings.id },
                data: updateData
            })
        }

        console.log('✅ Settings updated:', settings)

        return NextResponse.json(settings)
    } catch (error) {
        console.error('❌ Error updating settings:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

