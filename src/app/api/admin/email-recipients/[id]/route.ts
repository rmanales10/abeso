import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { email, name, active } = await request.json()

        const recipient = await prisma.emailRecipient.update({
            where: { id: params.id },
            data: {
                email,
                name,
                active
            }
        })

        return NextResponse.json(recipient)
    } catch (error) {
        console.error('Error updating email recipient:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await prisma.emailRecipient.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ message: 'Email recipient deleted successfully' })
    } catch (error) {
        console.error('Error deleting email recipient:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
