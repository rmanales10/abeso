import { NextRequest, NextResponse } from 'next/server'
import { sendOrganismIdentificationSms, OrganismData } from '@/lib/sms'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
    try {
        const { organismData, detectionTime } = await request.json()

        console.log('📱 Send organism SMS API called')
        console.log('🦎 Organism data:', organismData)
        console.log('⏰ Detection time:', detectionTime)

        // Validate required fields
        if (!organismData || !detectionTime) {
            return NextResponse.json({
                success: false,
                error: 'Missing required fields: organismData and detectionTime are required'
            }, { status: 400 })
        }

        // Get active SMS recipients from database
        const smsRecipients = await prisma.smsRecipient.findMany({
            where: { active: true }
        })

        console.log(`📱 Found ${smsRecipients.length} active SMS recipients`)

        if (smsRecipients.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No active SMS recipients found',
                sent: 0,
                failed: 0
            })
        }

        // Send SMS
        const result = await sendOrganismIdentificationSms(
            organismData as OrganismData,
            smsRecipients,
            detectionTime
        )

        console.log('📱 SMS sending result:', result)

        return NextResponse.json({
            success: result.success,
            message: `SMS sent: ${result.sent}, failed: ${result.failed}`,
            sent: result.sent,
            failed: result.failed,
            errors: result.errors
        })

    } catch (error) {
        console.error('❌ Error in send-organism-sms API:', error)
        return NextResponse.json({
            success: false,
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}

export async function GET(request: NextRequest) {
    try {
        // Test SMS connection
        const { testSmsConnection } = await import('@/lib/sms')
        const isConnected = await testSmsConnection()

        return NextResponse.json({
            success: isConnected,
            message: isConnected ? 'SMS connection successful' : 'SMS connection failed',
            connected: isConnected
        })

    } catch (error) {
        console.error('❌ Error testing SMS connection:', error)
        return NextResponse.json({
            success: false,
            error: 'Failed to test SMS connection',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}

