import { useState, useEffect, useRef } from 'react'

interface Detection {
    class: string
    score: number
    bbox: [number, number, number, number] // [x, y, width, height]
}

interface UseDetectionReturn {
    model: any
    isModelLoading: boolean
    modelStatus: 'not_started' | 'loading' | 'ready' | 'error'
    detectObjects: (mediaElement: HTMLVideoElement | HTMLImageElement) => Promise<Detection[]>
    error: string | null
}

export function useDetection(): UseDetectionReturn {
    const [model, setModel] = useState<any>(null)
    const [isModelLoading, setIsModelLoading] = useState(false)
    const [modelStatus, setModelStatus] = useState<'not_started' | 'loading' | 'ready' | 'error'>('not_started')
    const [error, setError] = useState<string | null>(null)
    const modelLoadPromise = useRef<Promise<any> | null>(null)

    const loadModel = async () => {
        if (model) return model
        if (modelLoadPromise.current) return modelLoadPromise.current

        setIsModelLoading(true)
        setModelStatus('loading')
        setError(null)

        modelLoadPromise.current = (async () => {
            try {
                console.log('🚀 Loading TensorFlow.js and COCO-SSD model...')

                // Dynamic imports to avoid SSR issues
                const [tf, cocoSsd] = await Promise.all([
                    import('@tensorflow/tfjs'),
                    import('@tensorflow-models/coco-ssd')
                ])

                // Load the model
                const detectionModel = await cocoSsd.load()
                console.log('✅ COCO-SSD model loaded successfully')

                setModel(detectionModel)
                setModelStatus('ready')
                setIsModelLoading(false)

                return detectionModel
            } catch (err) {
                console.error('❌ Model loading failed:', err)
                setError(err instanceof Error ? err.message : 'Unknown error')
                setModelStatus('error')
                setIsModelLoading(false)
                modelLoadPromise.current = null
                throw err
            }
        })()

        return modelLoadPromise.current
    }

    const detectObjects = async (mediaElement: HTMLVideoElement | HTMLImageElement): Promise<Detection[]> => {
        let currentModel = model

        if (!currentModel) {
            console.log('Model not loaded, loading now...')
            currentModel = await loadModel()
        }

        if (!currentModel) {
            throw new Error('Model failed to load')
        }

        try {
            console.log('🔍 Running detection with model:', !!currentModel)
            console.log('🔍 Media element type:', mediaElement.tagName)

            // For consistent coordinate mapping, always run detection on the actual media element
            // This ensures the model works with the same resolution as the display
            const predictions = await currentModel.detect(mediaElement)
            console.log('🔍 Raw predictions from model:', predictions.length, 'objects')

            // Log media element dimensions for debugging
            if (mediaElement instanceof HTMLVideoElement) {
                console.log('📐 Video dimensions:', {
                    videoWidth: mediaElement.videoWidth,
                    videoHeight: mediaElement.videoHeight,
                    clientWidth: mediaElement.clientWidth,
                    clientHeight: mediaElement.clientHeight
                })
            } else if (mediaElement instanceof HTMLImageElement) {
                console.log('📐 Image dimensions:', {
                    naturalWidth: mediaElement.naturalWidth,
                    naturalHeight: mediaElement.naturalHeight,
                    clientWidth: mediaElement.clientWidth,
                    clientHeight: mediaElement.clientHeight
                })
            }

            // Convert to our format
            const detections: Detection[] = predictions.map((pred: any) => ({
                class: pred.class,
                score: pred.score,
                bbox: [
                    pred.bbox[0], // x
                    pred.bbox[1], // y  
                    pred.bbox[2], // width
                    pred.bbox[3]  // height
                ]
            }))

            // Filter by confidence threshold
            const filteredDetections = detections.filter(detection => detection.score > 0.1)
            console.log('🔍 Filtered detections (confidence > 0.1):', filteredDetections.length)
            return filteredDetections
        } catch (err) {
            console.error('❌ Detection error:', err)
            throw err
        }
    }

    // Auto-load model on mount
    useEffect(() => {
        loadModel().catch(console.error)
    }, [])

    return {
        model,
        isModelLoading,
        modelStatus,
        detectObjects,
        error
    }
}
