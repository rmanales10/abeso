import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const recipients = await prisma.smsRecipient.findMany({
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(recipients)
    } catch (error) {
        console.error('Error fetching SMS recipients:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const { phone, name, active = true } = await request.json()

        const recipient = await prisma.smsRecipient.create({
            data: {
                phone,
                name,
                active
            }
        })

        return NextResponse.json(recipient, { status: 201 })
    } catch (error) {
        console.error('Error creating SMS recipient:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
