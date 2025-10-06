import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { buzzer } = await request.json()

        // Validate buzzer value
        if (typeof buzzer !== 'number' || (buzzer !== 0 && buzzer !== 1)) {
            return NextResponse.json(
                { error: 'Invalid buzzer value. Must be 0 (off) or 1 (on)' },
                { status: 400 }
            )
        }

        const buzzerUrl = `http://192.168.1.20:8000/buzzer?buzzer=${buzzer}`

        console.log(`🔔 Buzzer API called: ${buzzer === 1 ? 'ON' : 'OFF'}`)
        console.log(`🔔 URL: ${buzzerUrl}`)

        // Try multiple methods to ensure the request goes through
        let success = false
        let errorMessage = ''

        // Method 1: Fetch with CORS
        try {
            const response = await fetch(buzzerUrl, {
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache',
                headers: {
                    'Content-Type': 'application/json',
                }
            })
            console.log(`🔔 Buzzer ${buzzer === 1 ? 'ON' : 'OFF'} (CORS) - Response status: ${response.status}`)
            success = true
        } catch (corsError) {
            console.log('⚠️ CORS method failed, trying no-cors...')
            errorMessage = corsError instanceof Error ? corsError.message : 'CORS failed'
        }

        // Method 2: No-CORS fallback
        if (!success) {
            try {
                const response = await fetch(buzzerUrl, {
                    method: 'GET',
                    mode: 'no-cors',
                    cache: 'no-cache'
                })
                console.log(`🔔 Buzzer ${buzzer === 1 ? 'ON' : 'OFF'} (no-cors) - Request sent`)
                success = true
            } catch (noCorsError) {
                console.log('⚠️ no-cors method failed, trying server fetch...')
                errorMessage = noCorsError instanceof Error ? noCorsError.message : 'no-cors failed'
            }
        }

        // Method 3: Simple fetch without CORS (server-side fallback)
        if (!success) {
            try {
                const response = await fetch(buzzerUrl, {
                    method: 'GET',
                    cache: 'no-cache',
                    headers: {
                        'User-Agent': 'ABESO-Buzzer-Controller/1.0'
                    }
                })
                console.log(`🔔 Buzzer ${buzzer === 1 ? 'ON' : 'OFF'} (server-fetch) - Response status: ${response.status}`)
                success = true
            } catch (serverError) {
                console.log('⚠️ Server fetch method failed:', serverError)
                errorMessage = serverError instanceof Error ? serverError.message : 'Server fetch failed'
            }
        }

        if (success) {
            return NextResponse.json({
                success: true,
                message: `Buzzer turned ${buzzer === 1 ? 'ON' : 'OFF'}`,
                buzzer: buzzer,
                method: success ? 'Request sent successfully' : 'Failed to send request'
            })
        } else {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Failed to control buzzer',
                    details: errorMessage,
                    buzzer: buzzer
                },
                { status: 500 }
            )
        }

    } catch (error) {
        console.error('❌ Buzzer API error:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Internal server error',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const buzzer = searchParams.get('buzzer')

        if (!buzzer) {
            return NextResponse.json(
                { error: 'Missing buzzer parameter. Use ?buzzer=0 (off) or ?buzzer=1 (on)' },
                { status: 400 }
            )
        }

        const buzzerValue = parseInt(buzzer)

        // Validate buzzer value
        if (isNaN(buzzerValue) || (buzzerValue !== 0 && buzzerValue !== 1)) {
            return NextResponse.json(
                { error: 'Invalid buzzer value. Must be 0 (off) or 1 (on)' },
                { status: 400 }
            )
        }

        const buzzerUrl = `http://192.168.1.20:8000/buzzer?buzzer=${buzzerValue}`

        console.log(`🔔 Buzzer GET API called: ${buzzerValue === 1 ? 'ON' : 'OFF'}`)
        console.log(`🔔 URL: ${buzzerUrl}`)

        // Try multiple methods to ensure the request goes through
        let success = false
        let errorMessage = ''

        // Method 1: Fetch with CORS
        try {
            const response = await fetch(buzzerUrl, {
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache'
            })
            console.log(`🔔 Buzzer ${buzzerValue === 1 ? 'ON' : 'OFF'} (CORS) - Response status: ${response.status}`)
            success = true
        } catch (corsError) {
            console.log('⚠️ CORS method failed, trying no-cors...')
            errorMessage = corsError instanceof Error ? corsError.message : 'CORS failed'
        }

        // Method 2: No-CORS fallback
        if (!success) {
            try {
                const response = await fetch(buzzerUrl, {
                    method: 'GET',
                    mode: 'no-cors',
                    cache: 'no-cache'
                })
                console.log(`🔔 Buzzer ${buzzerValue === 1 ? 'ON' : 'OFF'} (no-cors) - Request sent`)
                success = true
            } catch (noCorsError) {
                console.log('⚠️ no-cors method failed, trying server fetch...')
                errorMessage = noCorsError instanceof Error ? noCorsError.message : 'no-cors failed'
            }
        }

        // Method 3: Simple fetch without CORS (server-side fallback)
        if (!success) {
            try {
                const response = await fetch(buzzerUrl, {
                    method: 'GET',
                    cache: 'no-cache',
                    headers: {
                        'User-Agent': 'ABESO-Buzzer-Controller/1.0'
                    }
                })
                console.log(`🔔 Buzzer ${buzzerValue === 1 ? 'ON' : 'OFF'} (server-fetch) - Response status: ${response.status}`)
                success = true
            } catch (serverError) {
                console.log('⚠️ Server fetch method failed:', serverError)
                errorMessage = serverError instanceof Error ? serverError.message : 'Server fetch failed'
            }
        }

        if (success) {
            return NextResponse.json({
                success: true,
                message: `Buzzer turned ${buzzerValue === 1 ? 'ON' : 'OFF'}`,
                buzzer: buzzerValue,
                method: 'Request sent successfully'
            })
        } else {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Failed to control buzzer',
                    details: errorMessage,
                    buzzer: buzzerValue
                },
                { status: 500 }
            )
        }

    } catch (error) {
        console.error('❌ Buzzer GET API error:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Internal server error',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}
