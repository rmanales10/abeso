import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const filter = await prisma.detectionFilter.findUnique({
            where: { id: params.id }
        })

        if (!filter) {
            return NextResponse.json(
                { error: 'Filter not found' },
                { status: 404 }
            )
        }

        return NextResponse.json(filter)
    } catch (error) {
        console.error('Error fetching detection filter:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const { enabled } = body

        console.log('📝 Updating filter:', params.id, 'with data:', { enabled })

        // Build update data object, only including defined fields
        const updateData: any = {}
        if (enabled !== undefined) {
            updateData.enabled = enabled
        }

        console.log('📝 Update data:', updateData)

        // Update the filter in the database
        const updatedFilter = await prisma.detectionFilter.update({
            where: { id: params.id },
            data: updateData
        })

        console.log('✅ Filter updated in database:', updatedFilter)

        return NextResponse.json(updatedFilter)
    } catch (error) {
        console.error('❌ Error updating detection filter:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
