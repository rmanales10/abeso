import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const history = await prisma.detectionHistory.findMany({
            orderBy: { timestamp: 'desc' },
            take: 100 // Limit to last 100 records
        })
        return NextResponse.json(history)
    } catch (error) {
        console.error('Error fetching detection history:', error)
        return NextResponse.json(
            { error: 'Failed to fetch detection history' },
            { status: 500 }
        )
    }
}
