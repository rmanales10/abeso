import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Default filters to seed the database
const defaultFilters = [
    {
        objectClass: 'person',
        enabled: true,
        description: 'Human beings in the field'
    },
    {
        objectClass: 'bird',
        enabled: true,
        description: 'Birds that might damage crops'
    },
    {
        objectClass: 'cat',
        enabled: false,
        description: 'Cats and other small animals'
    },
    {
        objectClass: 'dog',
        enabled: false,
        description: 'Dogs and other domestic animals'
    },
    {
        objectClass: 'car',
        enabled: false,
        description: 'Vehicles in the field area'
    },
    {
        objectClass: 'bicycle',
        enabled: false,
        description: 'Bicycles and other small vehicles'
    },
    {
        objectClass: 'cell phone',
        enabled: false,
        description: 'Mobile phones and devices'
    },
    {
        objectClass: 'book',
        enabled: false,
        description: 'Books and documents'
    },
    {
        objectClass: 'laptop',
        enabled: false,
        description: 'Laptops and computers'
    },
    {
        objectClass: 'bottle',
        enabled: false,
        description: 'Bottles and containers'
    }
]

export async function GET(request: NextRequest) {
    try {
        // Check if filters exist in database
        const existingFilters = await prisma.detectionFilter.findMany()

        // If no filters exist, seed the database with default filters
        if (existingFilters.length === 0) {
            console.log('Seeding detection filters...')
            await prisma.detectionFilter.createMany({
                data: defaultFilters
            })
            console.log('Detection filters seeded successfully')
        }

        // Fetch all filters from database
        const filters = await prisma.detectionFilter.findMany({
            orderBy: [
                { category: 'asc' },
                { objectClass: 'asc' }
            ]
        })

        return NextResponse.json(filters)
    } catch (error) {
        console.error('Error fetching detection filters:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
