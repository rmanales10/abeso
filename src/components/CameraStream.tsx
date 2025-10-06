'use client'

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { Camera, CameraOff } from 'lucide-react'

// Camera Configuration
const CAMERA_CONFIG = {
    HOSTED_CAMERA_URL: 'http://192.168.1.20:8080/?action=stream',
    CONNECTION_TIMEOUT: 3000
}

interface CameraStreamProps {
    onCameraActive?: (active: boolean) => void
    onCameraSource?: (source: string) => void
    className?: string
    height?: string
}

export interface CameraStreamRef {
    startCamera: () => Promise<boolean>
    stopCamera: () => void
    getMediaElement: () => HTMLImageElement | HTMLVideoElement | null
    isHostedCamera: () => boolean
}

const CameraStream = forwardRef<CameraStreamRef, CameraStreamProps>(
    ({ onCameraActive, onCameraSource, className = '', height = 'h-80' }, ref) => {
        const [cameraActive, setCameraActive] = useState(false)
        const [cameraSource, setCameraSource] = useState('')
        const [isConnecting, setIsConnecting] = useState(false)
        const [error, setError] = useState<string | null>(null)

        const videoRef = useRef<HTMLVideoElement>(null)
        const cameraImageRef = useRef<HTMLImageElement>(null)

        // Expose methods to parent component
        useImperativeHandle(ref, () => ({
            startCamera,
            stopCamera,
            getMediaElement: () => {
                const isHosted = cameraSource.includes('ABESO')
                return isHosted ? cameraImageRef.current : videoRef.current
            },
            isHostedCamera: () => cameraSource.includes('ABESO')
        }))

        // Notify parent of camera state changes
        useEffect(() => {
            onCameraActive?.(cameraActive)
        }, [cameraActive, onCameraActive])

        useEffect(() => {
            onCameraSource?.(cameraSource)
        }, [cameraSource, onCameraSource])

        const tryCameraUrl = async (): Promise<boolean> => {
            const url = CAMERA_CONFIG.HOSTED_CAMERA_URL
            console.log(`🎥 Trying camera URL:`, url)

            try {
                const success = await trySingleCameraUrl(url)
                if (success) {
                    console.log('✅ Hosted camera connected successfully')
                    setCameraSource('🌐 ABESO')
                    setCameraActive(true)
                    setError(null)
                    startImageStream(url)
                    return true
                }
            } catch (err) {
                console.warn(`❌ Failed to connect to ${url}:`, err)
            }

            return false
        }

        const trySingleCameraUrl = (url: string): Promise<boolean> => {
            return new Promise((resolve) => {
                const testImg = document.createElement('img')
                testImg.crossOrigin = 'anonymous'

                const timeout = setTimeout(() => {
                    console.warn(`⏰ Timeout connecting to ${url}`)
                    testImg.remove()
                    resolve(false)
                }, CAMERA_CONFIG.CONNECTION_TIMEOUT)

                testImg.addEventListener('load', () => {
                    clearTimeout(timeout)
                    console.log(`✅ Successfully connected to ${url}`)
                    testImg.remove()
                    resolve(true)
                })

                testImg.addEventListener('error', () => {
                    clearTimeout(timeout)
                    console.warn(`❌ Failed to connect to ${url}`)
                    testImg.remove()
                    resolve(false)
                })

                testImg.src = url
            })
        }

        const startImageStream = (url: string) => {
            if (cameraImageRef.current) {
                console.log('🎥 Setting up MJPEG stream:', url)
                cameraImageRef.current.crossOrigin = 'anonymous'
                cameraImageRef.current.src = url // MJPEG stream - no need for timestamp refresh

                cameraImageRef.current.addEventListener('load', () => {
                    console.log('✅ MJPEG stream loaded successfully')
                    console.log('📐 Image natural dimensions:', {
                        naturalWidth: cameraImageRef.current?.naturalWidth,
                        naturalHeight: cameraImageRef.current?.naturalHeight
                    })
                }, { once: true })

                cameraImageRef.current.addEventListener('error', () => {
                    console.error('❌ MJPEG stream failed to load')
                    setError('Failed to load camera stream')
                    setCameraActive(false)
                })
            }
        }

        const startLocalCamera = async (): Promise<boolean> => {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                console.warn('getUserMedia() is not supported by your browser')
                setError('Camera not supported by browser')
                return false
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
                if (videoRef.current) {
                    videoRef.current.srcObject = stream
                    setCameraSource('💻 Laptop Camera')
                    setCameraActive(true)
                    setError(null)
                    return true
                }
                return false
            } catch (err) {
                console.error('Camera access denied:', err)
                setError('Camera access denied')
                return false
            }
        }

        const startCamera = async (): Promise<boolean> => {
            setIsConnecting(true)
            setError(null)

            try {
                console.log('🔄 Trying hosted camera...')

                // Try hosted camera URL
                const hostedCameraStarted = await tryCameraUrl()

                if (hostedCameraStarted) {
                    console.log('✅ Hosted camera connected successfully')
                    setIsConnecting(false)
                    return true
                }

                console.log('⚠️ Hosted camera not available, trying laptop camera...')

                // Fall back to laptop camera
                const localCameraStarted = await startLocalCamera()

                if (!localCameraStarted) {
                    console.warn('❌ No cameras available')
                    setCameraSource('❌ No Camera')
                    setError('No cameras available')
                }

                setIsConnecting(false)
                return localCameraStarted
            } catch (err) {
                console.error('❌ Camera error:', err)
                setCameraSource('❌ No Camera')
                setError('Camera initialization failed')
                setIsConnecting(false)
                return false
            }
        }

        const stopCamera = () => {
            // Stop video stream
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream
                stream.getTracks().forEach(track => track.stop())
                videoRef.current.srcObject = null
            }

            // Clear image stream
            if (cameraImageRef.current) {
                cameraImageRef.current.src = ''
            }

            setCameraActive(false)
            setCameraSource('')
            setError(null)
            console.log('🛑 Camera stopped')
        }

        // Auto-start camera when component mounts
        useEffect(() => {
            if (!cameraActive) {
                startCamera()
            }

            return () => {
                stopCamera()
            }
        }, [])

        return (
            <div className={`relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden border-2 border-gray-200 shadow-lg ${className}`}>
                {/* MJPEG Stream for hosted camera */}
                <img
                    ref={cameraImageRef}
                    className={`w-full ${height} object-cover`}
                    style={{ display: cameraActive && cameraSource.includes('ABESO') ? 'block' : 'none' }}
                    alt="Camera Stream"
                />

                {/* Video element for laptop camera */}
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full ${height} object-cover`}
                    style={{ display: cameraActive && cameraSource.includes('Laptop') ? 'block' : 'none' }}
                />

                {/* Loading/Error States */}
                {isConnecting && (
                    <div className="flex items-center justify-center h-80 text-gray-500">
                        <div className="text-center p-8">
                            <div className="relative mb-8">
                                <Camera className="w-24 h-24 mx-auto text-gray-300 animate-pulse" />
                                <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                    <div className="w-4 h-4 bg-blue-500 rounded-full animate-ping"></div>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-400 mb-3">Connecting...</h3>
                            <p className="text-lg text-gray-500 mb-4">Establishing camera connection</p>
                            <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                <span>Connecting to camera stream</span>
                            </div>
                        </div>
                    </div>
                )}

                {!cameraActive && !isConnecting && (
                    <div className="flex items-center justify-center h-80 text-gray-500">
                        <div className="text-center p-8">
                            <div className="relative mb-8">
                                <CameraOff className="w-24 h-24 mx-auto text-gray-300 animate-pulse" />
                                <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                    <div className="w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-400 mb-3">
                                {error ? 'Camera Error' : 'Camera Ready'}
                            </h3>
                            <p className="text-lg text-gray-500 mb-4">
                                {error || 'Start live detection to monitor your rice field'}
                            </p>
                            {error && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-sm text-red-600">{error}</p>
                                </div>
                            )}
                            <button
                                onClick={startCamera}
                                disabled={isConnecting}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors duration-200 disabled:opacity-50"
                            >
                                {isConnecting ? 'Connecting...' : 'Retry Connection'}
                            </button>
                            <div className="flex items-center justify-center space-x-2 text-sm text-gray-400 mt-4">
                                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                <span>AI-powered pest detection</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Camera Status Overlay */}
                {cameraActive && (
                    <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-1 rounded-lg text-sm">
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span>{cameraSource}</span>
                        </div>
                    </div>
                )}
            </div>
        )
    }
)

CameraStream.displayName = 'CameraStream'

export default CameraStream
