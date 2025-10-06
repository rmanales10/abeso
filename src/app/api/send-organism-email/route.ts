import { NextRequest, NextResponse } from 'next/server'
import { sendOrganismIdentificationEmail, OrganismData } from '@/lib/email'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
    try {
        const { organismData, detectionTime, imageBase64 } = await request.json()

        console.log('📧 Send organism email API called')
        console.log('🦎 Organism data:', organismData)
        console.log('⏰ Detection time:', detectionTime)

        // Validate required fields
        if (!organismData || !detectionTime) {
            return NextResponse.json({
                success: false,
                error: 'Missing required fields: organismData and detectionTime are required'
            }, { status: 400 })
        }

        // Get active email recipients from database
        const emailRecipients = await prisma.emailRecipient.findMany({
            where: { active: true }
        })

        console.log(`📧 Found ${emailRecipients.length} active email recipients`)

        if (emailRecipients.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No active email recipients found',
                sent: 0,
                failed: 0
            })
        }

        // Send emails
        const result = await sendOrganismIdentificationEmail(
            organismData as OrganismData,
            emailRecipients,
            detectionTime,
            imageBase64
        )

        console.log('📧 Email sending result:', result)

        return NextResponse.json({
            success: result.success,
            message: `Emails sent: ${result.sent}, failed: ${result.failed}`,
            sent: result.sent,
            failed: result.failed,
            errors: result.errors
        })

    } catch (error) {
        console.error('❌ Error in send-organism-email API:', error)
        return NextResponse.json({
            success: false,
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}

export async function GET(request: NextRequest) {
    try {
        // Test email connection
        const { testEmailConnection } = await import('@/lib/email')
        const isConnected = await testEmailConnection()

        return NextResponse.json({
            success: isConnected,
            message: isConnected ? 'Email connection successful' : 'Email connection failed',
            connected: isConnected
        })

    } catch (error) {
        console.error('❌ Error testing email connection:', error)
        return NextResponse.json({
            success: false,
            error: 'Failed to test email connection',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}
