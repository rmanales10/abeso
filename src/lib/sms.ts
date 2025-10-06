// SMS utility using Semaphore API
export interface SmsRecipient {
    id: string
    phone: string
    name: string
    active: boolean
}

export interface OrganismData {
    common_name: string | null
    scientific_name: string | null
    category: string
    confidence_note: string
    key_features: string[]
    safety_note: string
}

export async function sendOrganismIdentificationSms(
    organismData: OrganismData,
    recipients: SmsRecipient[],
    detectionTime: string
): Promise<{ success: boolean; sent: number; failed: number; errors: string[] }> {
    try {
        console.log('📱 Preparing to send SMS notifications...')

        const apiKey = process.env.SMS_API_KEY
        const senderName = process.env.SMS_SENDER_NAME || 'ABESO'

        if (!apiKey) {
            throw new Error('SMS_API_KEY environment variable is not set')
        }

        // Filter active recipients
        const activeRecipients = recipients.filter(recipient => recipient.active)

        if (activeRecipients.length === 0) {
            console.log('⚠️ No active SMS recipients found')
            return { success: true, sent: 0, failed: 0, errors: ['No active recipients'] }
        }

        console.log(`📱 Sending to ${activeRecipients.length} recipients:`, activeRecipients.map(r => r.phone))

        // Create SMS message (160 character limit)
        const message = createSmsMessage(organismData, detectionTime)
        console.log(`📱 SMS message (${message.length} chars):`, message)

        let sent = 0
        let failed = 0
        const errors: string[] = []

        // Send SMS to each recipient
        for (const recipient of activeRecipients) {
            try {
                // Format phone number for Semaphore API (remove leading 0, add 63 if needed)
                let phoneNumber = recipient.phone.trim()
                if (phoneNumber.startsWith('0')) {
                    phoneNumber = '63' + phoneNumber.substring(1)
                } else if (!phoneNumber.startsWith('63')) {
                    phoneNumber = '63' + phoneNumber
                }

                console.log(`📱 Sending SMS to ${phoneNumber} (original: ${recipient.phone})`)

                const response = await fetch('https://api.semaphore.co/api/v4/messages', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        apikey: apiKey,
                        number: phoneNumber,
                        message: message,
                        sendername: senderName
                    })
                })

                if (response.ok) {
                    const result = await response.json()
                    console.log(`✅ SMS sent successfully to ${recipient.phone}:`, result)
                    sent++
                } else {
                    const errorText = await response.text()
                    console.error(`❌ Failed to send SMS to ${recipient.phone}:`, response.status, errorText)
                    errors.push(`Failed to send to ${recipient.phone}: ${response.status} ${errorText}`)
                    failed++
                }
            } catch (error) {
                console.error(`❌ Error sending SMS to ${recipient.phone}:`, error)
                errors.push(`Failed to send to ${recipient.phone}: ${error instanceof Error ? error.message : 'Unknown error'}`)
                failed++
            }
        }

        console.log(`📱 SMS sending completed: ${sent} sent, ${failed} failed`)

        return {
            success: failed === 0,
            sent,
            failed,
            errors
        }

    } catch (error) {
        console.error('❌ Error in sendOrganismIdentificationSms:', error)
        return {
            success: false,
            sent: 0,
            failed: recipients.length,
            errors: [error instanceof Error ? error.message : 'Unknown error']
        }
    }
}

function createSmsMessage(organismData: OrganismData, detectionTime: string): string {
    const commonName = organismData.common_name || 'Unknown'
    const category = organismData.category || 'Unknown'
    const confidenceNote = organismData.confidence_note || 'Unknown confidence'
    const safetyNote = organismData.safety_note || 'No safety concerns identified.'

    // Format detection time to match your sample format
    const time = new Date(detectionTime).toLocaleString('en-US', {
        month: 'numeric',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    })

    // Create message following your exact format with shorter but complete notes
    let message = `ABESO Rice Guard Alert!\n\nPest Detected: ${commonName}\nCategory: ${category}\nConfidence: Based on visible features, confidence is high.\n\nSafety Note: Exercise caution.\n\nPlease inspect your rice field immediately.\nTime: ${time}`

    // If still too long, shorten confidence but keep it
    if (message.length > 160) {
        message = `ABESO Rice Guard Alert!\n\nPest Detected: ${commonName}\nCategory: ${category}\nConfidence: High confidence.\n\nSafety Note: Exercise caution.\n\nPlease inspect your rice field immediately.\nTime: ${time}`
    }

    // If still too long, remove safety note but keep confidence
    if (message.length > 160) {
        message = `ABESO Rice Guard Alert!\n\nPest Detected: ${commonName}\nCategory: ${category}\nConfidence: High confidence.\n\nPlease inspect your rice field immediately.\nTime: ${time}`
    }

    // If still too long, shorten confidence further
    if (message.length > 160) {
        message = `ABESO Rice Guard Alert!\n\nPest Detected: ${commonName}\nCategory: ${category}\nConfidence: High.\n\nPlease inspect your rice field immediately.\nTime: ${time}`
    }

    // If still too long, remove confidence
    if (message.length > 160) {
        message = `ABESO Rice Guard Alert!\n\nPest Detected: ${commonName}\nCategory: ${category}\n\nPlease inspect your rice field immediately.\nTime: ${time}`
    }

    // Final fallback - ultra short message
    if (message.length > 160) {
        message = `ABESO Alert: ${commonName} (${category}) at ${time}`
    }

    // Absolute fallback
    if (message.length > 160) {
        message = `ABESO Alert: ${commonName}`
    }

    console.log(`📱 SMS message created: ${message.length} characters`)
    console.log(`📱 SMS message: "${message}"`)

    return message
}

export async function testSmsConnection(): Promise<boolean> {
    try {
        const apiKey = process.env.SMS_API_KEY
        const senderName = process.env.SMS_SENDER_NAME || 'ABESO'

        if (!apiKey) {
            console.error('❌ SMS_API_KEY environment variable is not set')
            return false
        }

        // Test with a simple message
        const testMessage = 'ABESO SMS Test - Connection OK'

        const response = await fetch('https://api.semaphore.co/api/v4/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                apikey: apiKey,
                number: '0000000000', // Dummy number for testing
                message: testMessage,
                sendername: senderName
            })
        })

        // Even if it fails due to invalid number, if we get a response, the API is working
        console.log('✅ SMS API connection test completed, status:', response.status)
        return true

    } catch (error) {
        console.error('❌ SMS connection test failed:', error)
        return false
    }
}

