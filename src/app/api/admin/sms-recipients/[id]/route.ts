import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { phone, name, active } = await request.json()

        const recipient = await prisma.smsRecipient.update({
            where: { id: params.id },
            data: {
                phone,
                name,
                active
            }
        })

        return NextResponse.json(recipient)
    } catch (error) {
        console.error('Error updating SMS recipient:', error)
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
        await prisma.smsRecipient.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ message: 'SMS recipient deleted successfully' })
    } catch (error) {
        console.error('Error deleting SMS recipient:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
