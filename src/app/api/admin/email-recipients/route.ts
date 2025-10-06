import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const recipients = await prisma.emailRecipient.findMany({
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(recipients)
    } catch (error) {
        console.error('Error fetching email recipients:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const { email, name, active = true } = await request.json()

        const recipient = await prisma.emailRecipient.create({
            data: {
                email,
                name,
                active
            }
        })

        return NextResponse.json(recipient, { status: 201 })
    } catch (error) {
        console.error('Error creating email recipient:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
