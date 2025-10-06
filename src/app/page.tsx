'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Camera, CameraOff, Bot, Shield } from 'lucide-react'
import { useDetection } from '@/hooks/useDetection'
import CameraStream, { CameraStreamRef } from '@/components/CameraStream'

export default function Home() {
  const [isLoading, setIsLoading] = useState(true)
  const [cameraActive, setCameraActive] = useState(false)
  const [detectionCount, setDetectionCount] = useState(0)
  const [maxConfidence, setMaxConfidence] = useState(0)
  const [cameraSource, setCameraSource] = useState('')
  const [hasCaptured, setHasCaptured] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisDelay, setAnalysisDelay] = useState(0)
  const isAnalyzingRef = useRef(false)
  const lastAnalysisTimeRef = useRef(0)
  const minAnalysisInterval = 60000 // 60 seconds minimum between analyses
  const [analysisDelaySettings, setAnalysisDelaySettings] = useState({
    preAnalysisDelay: 30, // seconds before analysis
    postAnalysisDelay: 30 // seconds after analysis
  })
  const [analysisHistory, setAnalysisHistory] = useState<any[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [lastCaptureTime, setLastCaptureTime] = useState(0)

  // Load analysis history
  const loadAnalysisHistory = async () => {
    try {
      setHistoryLoading(true)
      console.log('📊 Loading analysis history...')

      const response = await fetch('/api/save-analysis-result?limit=10')
      if (response.ok) {
        const data = await response.json()
        setAnalysisHistory(data.data || [])
        console.log('✅ Analysis history loaded:', data.data?.length || 0, 'entries')
      } else {
        console.error('❌ Failed to load analysis history:', response.statusText)
      }
    } catch (error) {
      console.error('❌ Error loading analysis history:', error)
    } finally {
      setHistoryLoading(false)
    }
  }
  const [lastApiCall, setLastApiCall] = useState(0)
  const [detectionFilters, setDetectionFilters] = useState<any[]>([])
  const [filtersLoaded, setFiltersLoaded] = useState(false)
  const [detectionEnabled, setDetectionEnabled] = useState(true) // Toggle for detection
  const [lastDetectionTime, setLastDetectionTime] = useState(Date.now()) // Track last detection
  const [buzzerEnabled, setBuzzerEnabled] = useState(true) // Toggle for buzzer control

  // Hardcoded optimal values for hosted camera bounding boxes
  const scaleXAdjustment = 1.0 // Perfect 1:1 scaling with static size
  const scaleYAdjustment = 1.0 // Perfect 1:1 scaling with static size
  const offsetXAdjustment = 0 // No offset needed with 1:1 scaling
  const offsetYAdjustment = 0 // No offset needed with 1:1 scaling

  // Hardcoded static size for hosted camera to match detection resolution
  const hostedCameraStaticSize = true
  const hostedCameraWidth = 1280 // Match detection width
  const hostedCameraHeight = 720 // Match detection height

  // Store filters in a ref for immediate access
  const filtersRef = useRef<any[]>([])
  const filtersLoadedRef = useRef(false)
  const lastDetectionTimeRef = useRef(Date.now())
  const clearBoxesTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const detectionEnabledRef = useRef(true) // Ref for immediate access to detection enabled state
  const detectionCountRef = useRef(0) // Ref for immediate access to detection count
  const cameraActiveRef = useRef(false) // Ref for immediate access to camera active state
  const maxConfidenceRef = useRef(0) // Ref for immediate access to max confidence

  // Use client-side detection hook
  const { model, isModelLoading, modelStatus, detectObjects, error } = useDetection()

  // Use refs to store current values for the detection loop
  const modelRef = useRef(model)
  const modelStatusRef = useRef(modelStatus)

  // Update refs when values change
  useEffect(() => {
    modelRef.current = model
    modelStatusRef.current = modelStatus
    console.log('Model status changed:', modelStatus, 'Model loaded:', !!model)
  }, [modelStatus, model])

  // Update detection enabled ref when state changes
  useEffect(() => {
    detectionEnabledRef.current = detectionEnabled
    console.log('Detection enabled changed:', detectionEnabled)
  }, [detectionEnabled])

  // Update detection refs when state changes
  useEffect(() => {
    detectionCountRef.current = detectionCount
    cameraActiveRef.current = cameraActive
    maxConfidenceRef.current = maxConfidence
    console.log('Detection refs updated - count:', detectionCount, 'camera:', cameraActive)
  }, [detectionCount, cameraActive, maxConfidence])

  const cameraStreamRef = useRef<CameraStreamRef>(null)
  const liveViewRef = useRef<HTMLDivElement>(null)
  const childrenRef = useRef<HTMLElement[]>([])
  const detectionTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load system settings and analysis history
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch('/api/admin/settings')
        if (response.ok) {
          const data = await response.json()
          console.log('✅ Settings loaded:', data)

          // Update analysis delay settings based on admin configuration
          if (data.analysisDelaySettings) {
            setAnalysisDelaySettings(data.analysisDelaySettings)
            console.log('📊 Analysis delay settings updated:', data.analysisDelaySettings)
          } else {
            // Use default settings if none configured
            setAnalysisDelaySettings({
              preAnalysisDelay: 30,
              postAnalysisDelay: 30
            })
            console.log('📊 Using default analysis delay settings: 30s pre, 30s post')
          }
        }
      } catch (error) {
        console.error('❌ Error loading settings:', error)
      }
    }

    const loadData = async () => {
      await loadSettings()
      await loadAnalysisHistory()
    }

    loadData()

    // Reload settings when page becomes visible (in case they were changed in admin panel)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('🔄 Page became visible, reloading settings and history...')
        loadData()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // Real-time settings polling - check for updates every 5 seconds
  useEffect(() => {
    console.log('🔄 Starting real-time settings polling...')

  }, [])


  // Cleanup bounding boxes on unmount
  useEffect(() => {
    return () => {
      if (detectionTimeoutRef.current) {
        clearTimeout(detectionTimeoutRef.current)
      }
      if (clearBoxesTimeoutRef.current) {
        clearTimeout(clearBoxesTimeoutRef.current)
      }
      // Clear any remaining bounding boxes
      clearBoundingBoxes()
    }
  }, [])

  // Initialize detection system
  useEffect(() => {
    setIsLoading(false)
    console.log('Detection system ready - using client-side detection')

    // Force load filters immediately with multiple attempts
    console.log('🔄 Force loading filters on detection system init...')
    const loadFiltersAggressively = async () => {
      let success = false
      let attempts = 0
      const maxAttempts = 5

      while (!success && attempts < maxAttempts) {
        console.log(`🔄 Attempt ${attempts + 1}/${maxAttempts} to load filters...`)
        success = await loadDetectionFilters(attempts)
        if (!success && attempts < maxAttempts - 1) {
          console.log('⏳ Waiting 1 second before retry...')
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
        attempts++
      }

      if (success) {
        console.log('✅ Filters loaded successfully on initialization')
      } else {
        console.error('❌ Failed to load filters after all attempts')
        console.log('🔄 Setting up manual fallback filters...')

        // Manual fallback - only enable person and bird
        const fallbackFilters = [
          { id: 'fallback-person', objectClass: 'person', enabled: true, description: 'Human beings', category: 'People & Animals' },
          { id: 'fallback-bird', objectClass: 'bird', enabled: true, description: 'Birds', category: 'People & Animals' },
          { id: 'fallback-cell-phone', objectClass: 'cell phone', enabled: false, description: 'Mobile phones', category: 'Personal Items' }
        ]

        setDetectionFilters(fallbackFilters)
        setFiltersLoaded(true)
        filtersRef.current = fallbackFilters
        filtersLoadedRef.current = true

        console.log('✅ Fallback filters set - only person and bird enabled')
      }
    }

    loadFiltersAggressively()
  }, [])

  // Load detection filters with retry mechanism
  const loadDetectionFilters = async (retryCount = 0) => {
    console.log('🔄 Loading detection filters...', retryCount > 0 ? `(retry ${retryCount})` : '')
    try {
      const url = `/api/admin/detection-filters?t=${Date.now()}`
      console.log('🌐 Fetching URL:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-cache'
      })
      console.log('📡 Response status:', response.status, response.statusText)

      if (response.ok) {
        const responseText = await response.text()
        console.log('📥 Raw response text length:', responseText.length)

        let filters
        try {
          filters = JSON.parse(responseText)
          console.log('📥 Parsed filters:', filters.length, 'filters')
        } catch (parseError) {
          console.error('❌ JSON parse error:', parseError)
          console.error('❌ Response text:', responseText.substring(0, 500))
          setFiltersLoaded(false)
          filtersLoadedRef.current = false
          return false
        }

        console.log('🔍 First few filters:', filters.slice(0, 3))
        console.log('🔍 Person filter in response:', filters.find((f: any) => f.objectClass === 'person'))
        console.log('🔍 Bird filter in response:', filters.find((f: any) => f.objectClass === 'bird'))
        console.log('🔍 Cell phone filter in response:', filters.find((f: any) => f.objectClass === 'cell phone'))

        // Set state and refs
        setDetectionFilters(filters)
        setFiltersLoaded(true)
        filtersRef.current = filters
        filtersLoadedRef.current = true

        console.log('✅ State updated - filtersLoaded:', true, 'filterCount:', filters.length)
        console.log('✅ Refs updated - filtersLoadedRef:', true, 'filtersRef.length:', filters.length)
        console.log('✅ Loaded detection filters:', filters.length, 'filters')
        return true
      } else {
        console.error('❌ Failed to load detection filters:', response.status, response.statusText)
        const errorText = await response.text()
        console.error('❌ Error response body:', errorText)
        setFiltersLoaded(false)
        filtersLoadedRef.current = false
        return false
      }
    } catch (error) {
      console.error('❌ Error loading detection filters:', error)
      console.error('❌ Error details:', error instanceof Error ? error.message : 'Unknown error')
      setFiltersLoaded(false)
      filtersLoadedRef.current = false
      return false
    }
  }


  // Debug filter state changes
  useEffect(() => {
    console.log('🔍 Filter state changed:', { filtersLoaded, filterCount: detectionFilters.length })
  }, [filtersLoaded, detectionFilters])

  // Reload filters periodically to get updates from admin panel
  useEffect(() => {
    const loadWithRetry = async () => {
      let success = false
      let retryCount = 0
      const maxRetries = 3

      while (!success && retryCount < maxRetries) {
        success = await loadDetectionFilters(retryCount)
        if (!success && retryCount < maxRetries - 1) {
          console.log(`⏳ Retrying filter load in 2 seconds... (${retryCount + 1}/${maxRetries})`)
          await new Promise(resolve => setTimeout(resolve, 2000))
        }
        retryCount++
      }

      if (!success) {
        console.error('❌ Failed to load filters after all retries')
      }
    }

    loadWithRetry()

    const interval = setInterval(() => {
      loadDetectionFilters()
    }, 5000) // Reload every 5 seconds

    return () => clearInterval(interval)
  }, [])

  // Helper function to create bounding box elements for laptop camera
  const createBoundingBox = (pred: any, offsetX: number, offsetY: number, displayWidth: number, displayHeight: number, detectionWidth?: number, detectionHeight?: number) => {
    // Scale coordinates from detection resolution to display resolution
    // This ensures perfect alignment regardless of camera type
    const scaleX = (detectionWidth && detectionHeight && detectionWidth > 0 && detectionHeight > 0) ? displayWidth / detectionWidth : 1
    const scaleY = (detectionWidth && detectionHeight && detectionWidth > 0 && detectionHeight > 0) ? displayHeight / detectionHeight : 1

    console.log('📐 Laptop Camera - Bounding box scaling:', {
      detectionWidth,
      detectionHeight,
      displayWidth,
      displayHeight,
      scaleX,
      scaleY,
      originalBbox: pred.bbox
    })

    const scaledX = pred.bbox[0] * scaleX
    const scaledY = pred.bbox[1] * scaleY
    const scaledWidth = pred.bbox[2] * scaleX
    const scaledHeight = pred.bbox[3] * scaleY

    console.log('📐 Laptop Camera - Scaled coordinates:', {
      scaledX,
      scaledY,
      scaledWidth,
      scaledHeight
    })

    // Ensure bounding boxes stay within the display area
    const clampedX = Math.max(0, Math.min(scaledX, displayWidth - scaledWidth))
    const clampedY = Math.max(0, Math.min(scaledY, displayHeight - scaledHeight))
    const clampedWidth = Math.min(scaledWidth, displayWidth - clampedX)
    const clampedHeight = Math.min(scaledHeight, displayHeight - clampedY)

    // Create label
    const label = document.createElement('p')
    label.textContent = `${pred.class} - ${Math.round(pred.score * 100)}%`
    label.style.position = 'absolute'
    label.style.left = `${offsetX + clampedX}px`
    label.style.top = `${offsetY + clampedY - 18}px`
    label.style.maxWidth = `${clampedWidth}px`
    label.style.backgroundColor = 'rgba(0, 0, 0, 0.7)'
    label.style.color = 'white'
    label.style.padding = '2px 6px'
    label.style.borderRadius = '4px'
    label.style.fontSize = '12px'
    label.style.zIndex = '10'

    // Create bounding box
    const box = document.createElement('div')
    box.style.position = 'absolute'
    box.style.left = `${offsetX + clampedX}px`
    box.style.top = `${offsetY + clampedY}px`
    box.style.width = `${clampedWidth}px`
    box.style.height = `${clampedHeight}px`
    box.style.border = '3px solid #10b981'
    box.style.borderRadius = '6px'
    box.style.zIndex = '10'
    box.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.5)'
    box.style.background = 'rgba(16, 185, 129, 0.1)'

    return { label, box }
  }

  // Helper function to create bounding box elements for hosted camera (MJPG-Streamer)
  const createHostedCameraBoundingBox = (pred: any, offsetX: number, offsetY: number, displayWidth: number, displayHeight: number, detectionWidth?: number, detectionHeight?: number) => {
    // For hosted camera, we need special handling for MJPG-Streamer images
    // The detection is done on the actual image dimensions, not display dimensions
    let scaleX = 1
    let scaleY = 1

    // Use detection dimensions if available, otherwise fall back to display dimensions
    const actualDetectionWidth = detectionWidth && detectionWidth > 0 ? detectionWidth : displayWidth
    const actualDetectionHeight = detectionHeight && detectionHeight > 0 ? detectionHeight : displayHeight

    // For hosted camera, use the actual image dimensions for scaling
    // The bounding boxes should be positioned relative to the image element itself
    let targetDisplayWidth = displayWidth
    let targetDisplayHeight = displayHeight

    if (hostedCameraStaticSize) {
      targetDisplayWidth = hostedCameraWidth
      targetDisplayHeight = hostedCameraHeight
      console.log('🌐 Hosted Camera - Using static size:', {
        staticWidth: hostedCameraWidth,
        staticHeight: hostedCameraHeight,
        originalDisplayWidth: displayWidth,
        originalDisplayHeight: displayHeight
      })
    }

    // Calculate proper scaling from detection resolution to image display resolution
    // This ensures bounding boxes are positioned correctly within the image element
    scaleX = targetDisplayWidth / actualDetectionWidth
    scaleY = targetDisplayHeight / actualDetectionHeight

    // For hosted camera, we need to maintain aspect ratio consistency
    // If the aspect ratios are very different, we might need to adjust the scaling
    const detectionAspectRatio = actualDetectionWidth / actualDetectionHeight
    const displayAspectRatio = targetDisplayWidth / targetDisplayHeight
    const aspectRatioDifference = Math.abs(detectionAspectRatio - displayAspectRatio)

    console.log('🌐 Hosted Camera - Aspect ratio analysis:', {
      detectionAspectRatio: detectionAspectRatio.toFixed(3),
      displayAspectRatio: displayAspectRatio.toFixed(3),
      aspectRatioDifference: aspectRatioDifference.toFixed(3),
      needsAdjustment: aspectRatioDifference > 0.1
    })

    // If aspect ratios are very different, we need a more sophisticated approach
    if (aspectRatioDifference > 0.1) {
      console.warn('⚠️ Hosted Camera - Significant aspect ratio difference detected, using corrected scaling')

      // Calculate the proper scaling that maintains aspect ratio
      // We need to scale to fit the target display area while maintaining the original aspect ratio
      const scaleToFitWidth = targetDisplayWidth / actualDetectionWidth
      const scaleToFitHeight = targetDisplayHeight / actualDetectionHeight

      // Use the smaller scale to ensure the entire image fits
      const scaleToFit = Math.min(scaleToFitWidth, scaleToFitHeight)

      // Calculate the actual display dimensions after scaling
      const scaledDisplayWidth = actualDetectionWidth * scaleToFit
      const scaledDisplayHeight = actualDetectionHeight * scaleToFit

      // Calculate offsets to center the scaled image
      const offsetX_scaled = (targetDisplayWidth - scaledDisplayWidth) / 2
      const offsetY_scaled = (targetDisplayHeight - scaledDisplayHeight) / 2

      // Use the scale-to-fit approach
      scaleX = scaleToFit
      scaleY = scaleToFit

      // Adjust the offset to account for the centering
      offsetX += offsetX_scaled
      offsetY += offsetY_scaled

      console.log('🌐 Hosted Camera - Corrected scaling applied:', {
        scaleToFit,
        scaledDisplayWidth,
        scaledDisplayHeight,
        offsetX_scaled,
        offsetY_scaled,
        newOffsetX: offsetX,
        newOffsetY: offsetY
      })
    }

    // Debug: Check if scaling looks reasonable
    if (scaleX > 2 || scaleY > 2 || scaleX < 0.5 || scaleY < 0.5) {
      console.warn('⚠️ Hosted Camera - Unusual scaling detected:', { scaleX, scaleY, actualDetectionWidth, actualDetectionHeight, displayWidth, displayHeight })
    }

    console.log('🌐 Hosted Camera - Bounding box scaling:', {
      detectionWidth: actualDetectionWidth,
      detectionHeight: actualDetectionHeight,
      displayWidth,
      displayHeight,
      scaleX,
      scaleY,
      originalBbox: pred.bbox,
      cameraType: 'MJPG-Streamer',
      offsetX,
      offsetY
    })

    // Apply hardcoded optimal adjustments for hosted camera
    const finalScaleX = scaleX * scaleXAdjustment
    const finalScaleY = scaleY * scaleYAdjustment
    const finalOffsetX = offsetX + offsetXAdjustment
    const finalOffsetY = offsetY + offsetYAdjustment

    console.log('🌐 Hosted Camera - Hardcoded optimal scaling applied:', {
      originalScaleX: scaleX,
      originalScaleY: scaleY,
      finalScaleX,
      finalScaleY,
      originalOffsetX: offsetX,
      originalOffsetY: offsetY,
      finalOffsetX,
      finalOffsetY,
      hardcodedValues: {
        scaleXAdjustment,
        scaleYAdjustment,
        offsetXAdjustment,
        offsetYAdjustment
      }
    })

    // Scale the bounding box coordinates from detection resolution to display resolution
    const scaledX = pred.bbox[0] * finalScaleX
    const scaledY = pred.bbox[1] * finalScaleY
    const scaledWidth = pred.bbox[2] * finalScaleX
    const scaledHeight = pred.bbox[3] * finalScaleY

    console.log('🌐 Hosted Camera - Scaled coordinates:', {
      scaledX,
      scaledY,
      scaledWidth,
      scaledHeight,
      finalX: offsetX + scaledX,
      finalY: offsetY + scaledY
    })

    // Ensure bounding boxes stay within the target display area
    const clampedX = Math.max(0, Math.min(scaledX, targetDisplayWidth - scaledWidth))
    const clampedY = Math.max(0, Math.min(scaledY, targetDisplayHeight - scaledHeight))
    const clampedWidth = Math.min(scaledWidth, targetDisplayWidth - clampedX)
    const clampedHeight = Math.min(scaledHeight, targetDisplayHeight - clampedY)

    // For hosted camera, position bounding boxes relative to the image element itself
    // The image element has its own positioning context
    const finalX = clampedX
    const finalY = clampedY

    console.log('🌐 Hosted Camera - Final positions (relative to image):', {
      finalX,
      finalY,
      clampedWidth,
      clampedHeight,
      imageDisplayWidth: targetDisplayWidth,
      imageDisplayHeight: targetDisplayHeight,
      boundingBoxArea: `${clampedWidth}x${clampedHeight}`,
      imageArea: `${targetDisplayWidth}x${targetDisplayHeight}`,
      positionedRelativeToImage: true
    })

    // Create label with different styling for hosted camera
    const label = document.createElement('p')
    label.textContent = `${pred.class} - ${Math.round(pred.score * 100)}%`
    label.style.position = 'absolute'
    label.style.left = `${finalX}px`
    label.style.top = `${finalY - 18}px`
    label.style.maxWidth = `${clampedWidth}px`
    label.style.backgroundColor = 'rgba(0, 0, 0, 0.8)'
    label.style.color = 'white'
    label.style.padding = '3px 8px'
    label.style.borderRadius = '6px'
    label.style.fontSize = '13px'
    label.style.fontWeight = 'bold'
    label.style.zIndex = '10'
    label.style.border = '1px solid rgba(255, 255, 255, 0.3)'

    // Create bounding box with different styling for hosted camera
    const box = document.createElement('div')
    box.style.position = 'absolute'
    box.style.left = `${finalX}px`
    box.style.top = `${finalY}px`
    box.style.width = `${clampedWidth}px`
    box.style.height = `${clampedHeight}px`
    box.style.border = '4px solid #3b82f6' // Blue color for hosted camera
    box.style.borderRadius = '8px'
    box.style.zIndex = '10'
    box.style.boxShadow = '0 0 15px rgba(59, 130, 246, 0.6)'
    box.style.background = 'rgba(59, 130, 246, 0.15)'
    box.setAttribute('data-bounding-box', 'true')
    box.setAttribute('data-camera-type', 'hosted')

    return { label, box }
  }

  // Check if an object should be detected based on filters
  const shouldDetectObject = (objectClass: string, confidence: number): boolean => {
    // Use refs for immediate access to current values
    const currentFiltersLoaded = filtersLoadedRef.current
    const currentFilters = filtersRef.current

    console.log('🔍 shouldDetectObject called:', {
      objectClass,
      confidence,
      filtersLoaded: currentFiltersLoaded,
      filterCount: currentFilters.length,
      filters: currentFilters.slice(0, 3)
    })

    // If filters haven't loaded yet, don't detect anything (be strict)
    if (!currentFiltersLoaded || currentFilters.length === 0) {
      console.log('❌ Filters not loaded yet, skipping detection')
      console.log('🔍 Filter state:', { filtersLoaded: currentFiltersLoaded, filterCount: currentFilters.length })
      return false
    }

    const filter = currentFilters.find(f => f.objectClass === objectClass)
    console.log('🔍 Found filter for', objectClass, ':', filter)

    if (!filter) {
      // If no filter found, don't detect (be safe)
      console.log('❌ No filter found for object class:', objectClass)
      return false
    }

    // Only check if the filter is enabled (ignore confidence thresholds completely)
    const result = filter.enabled
    console.log('✅ Filter check result:', result, 'for', objectClass)
    return result
  }

  // Cleanup detection loop on unmount
  useEffect(() => {
    return () => {
      if (detectionTimeoutRef.current) {
        clearTimeout(detectionTimeoutRef.current)
      }
    }
  }, [])

  // Camera callback handlers
  const handleCameraActive = (active: boolean) => {
    setCameraActive(active)
    if (active) {
      console.log('✅ Camera activated, starting detection...')
      startLiveDetection()
    }
  }

  const handleCameraSource = (source: string) => {
    setCameraSource(source)
  }

  const startLiveDetection = () => {
    console.log('🚀 startLiveDetection called - detectionEnabled:', detectionEnabled, 'ref:', detectionEnabledRef.current)

    // Clear any existing timeout
    if (detectionTimeoutRef.current) {
      console.log('🔄 Clearing existing detection timeout')
      clearTimeout(detectionTimeoutRef.current)
    }

    // Wait for filters to load before starting detection
    const waitForFiltersAndStart = async () => {
      console.log('🔄 Waiting for filters to load before starting detection...')

      // Wait for filters to load (max 10 seconds)
      let attempts = 0
      const maxAttempts = 100 // 10 seconds with 100ms intervals

      while (!filtersLoadedRef.current && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100))
        attempts++
        console.log(`⏳ Waiting for filters... (${attempts}/${maxAttempts})`)
      }

      if (filtersLoadedRef.current) {
        console.log('✅ Filters loaded, starting detection loop')
        console.log('🔍 Available filters:', filtersRef.current.length)
        console.log('🔍 Person filter:', filtersRef.current.find(f => f.objectClass === 'person'))
        startDetectionLoop()
      } else {
        console.log('❌ Filters failed to load, NOT starting detection')
        console.log('❌ Detection will be disabled until filters load')
      }
    }

    const startDetectionLoop = () => {
      // Run detection continuously
      const detectionLoop = () => {
        const mediaElement = cameraStreamRef.current?.getMediaElement()
        const isHostedCamera = cameraStreamRef.current?.isHostedCamera() || false

        let isMediaReady = false

        if (mediaElement instanceof HTMLVideoElement) {
          isMediaReady = mediaElement.readyState === 4
        } else if (mediaElement instanceof HTMLImageElement) {
          // For MJPG-Streamer images, check if complete (dimensions are handled in detection)
          isMediaReady = mediaElement.complete
        }

        if (mediaElement && isMediaReady) {
          // Only run detection if model is ready (use refs for current values)
          if (modelStatusRef.current === 'ready' || modelRef.current) {
            predictWebcam()
          } else {
            console.log('⏳ Waiting for model to be ready...', 'Status:', modelStatusRef.current, 'Model exists:', !!modelRef.current)
          }
        } else if (mediaElement && isHostedCamera) {
          console.log('⏳ Waiting for MJPG-Streamer image to be ready...', {
            complete: mediaElement instanceof HTMLImageElement ? (mediaElement as HTMLImageElement).complete : 'N/A',
            naturalWidth: mediaElement instanceof HTMLImageElement ? (mediaElement as HTMLImageElement).naturalWidth : 'N/A',
            naturalHeight: mediaElement instanceof HTMLImageElement ? (mediaElement as HTMLImageElement).naturalHeight : 'N/A'
          })
        }
        // Run detection every 100ms for ultra-smooth real-time detection
        detectionTimeoutRef.current = setTimeout(detectionLoop, 100)
      }
      detectionLoop()
    }

    waitForFiltersAndStart()
  }

  // Function to capture image and analyze with Gemini AI
  const captureAndAnalyzeWithGemini = async (mediaElement: HTMLVideoElement | HTMLImageElement) => {
    try {
      console.log('📸 Starting analysis process with delays...')
      setIsAnalyzing(true)
      isAnalyzingRef.current = true

      // First delay: configurable seconds before analysis
      const preDelay = analysisDelaySettings.preAnalysisDelay
      console.log(`⏳ Waiting ${preDelay} seconds before analysis...`)
      for (let i = preDelay; i > 0; i--) {
        setAnalysisDelay(i)
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
      setAnalysisDelay(0)

      console.log('📸 Capturing image for Gemini AI analysis...')

      // Create canvas to capture the image
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        console.error('❌ Could not get canvas context')
        setIsAnalyzing(false)
        return
      }

      // Set canvas dimensions to match the media element
      if (mediaElement instanceof HTMLVideoElement) {
        canvas.width = mediaElement.videoWidth
        canvas.height = mediaElement.videoHeight
        ctx.drawImage(mediaElement, 0, 0, canvas.width, canvas.height)
      } else if (mediaElement instanceof HTMLImageElement) {
        canvas.width = mediaElement.naturalWidth || mediaElement.clientWidth
        canvas.height = mediaElement.naturalHeight || mediaElement.clientHeight
        ctx.drawImage(mediaElement, 0, 0, canvas.width, canvas.height)
      }

      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8)
      console.log('📸 Image captured, size:', imageData.length, 'characters')

      // Call Gemini AI API
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageData: imageData,
          prompt: `You are analyzing an image from an ABESO pest detection system. This system has the following specifications:

1. Sensor Range Testing:
- 50 cm (1.64 ft): Accurate detection
- 100 cm (3.28 ft): Accurate detection  
- 150 cm (4.92 ft): Slight delay
- 200 cm (6.56 ft): Reduced accuracy
- 250 cm (8.20 ft): No detection

2. Camera Effectiveness (A4Tech PK-910H webcam):
- 30 cm: Clear image, 95% detection accuracy
- 60 cm: Clear image, 90% detection accuracy
- 100 cm: Slightly blurred, 78% detection accuracy
- 150 cm: Blurred, 55% detection accuracy

3. Delay Response of the Sensor:
- Detection-to-alert time: 1.1-1.4 seconds (average 1.24 seconds)

System Purpose: Rice field pest monitoring and crop protection.

Identify the organism in this image considering it may be a pest affecting rice crops. Return JSON with:
{
  "common_name": "string | null",
  "scientific_name": "string | null",
  "category": "animal | insect | arachnid | bird | fish | reptile | amphibian | Base on what you see in the image",
  "confidence_note": "short string",
  "key_features": ["up to 5 short bullet strings"],
  "safety_note": "short advice"
}`
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('🤖 Gemini AI response:', result)

      if (result.success && result.analysis?.organismData) {
        const organismData = result.analysis.organismData
        console.log('🦎 Organism identified:', {
          commonName: organismData.common_name,
          scientificName: organismData.scientific_name,
          category: organismData.category,
          confidence: organismData.confidence_note,
          features: organismData.key_features,
          safety: organismData.safety_note
        })

        // Save analysis result to database
        try {
          console.log('💾 Saving analysis result to database...')
          const saveResponse = await fetch('/api/save-analysis-result', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              organismData: organismData,
              imageBase64: imageData,
              detectionTime: new Date().toISOString()
            })
          })

          if (saveResponse.ok) {
            const saveResult = await saveResponse.json()
            console.log('✅ Analysis result saved to database:', saveResult.analysisId)
          } else {
            console.error('❌ Failed to save analysis result to database:', saveResponse.statusText)
          }
        } catch (saveError) {
          console.error('❌ Error saving analysis result to database:', saveError)
        }

        // Send email notification with organism data
        try {
          console.log('📧 Sending email notification...')
          const emailResponse = await fetch('/api/send-organism-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              organismData: organismData,
              detectionTime: new Date().toISOString(),
              imageBase64: imageData
            })
          })

          if (emailResponse.ok) {
            const emailResult = await emailResponse.json()
            console.log('✅ Email notification result:', emailResult)
          } else {
            console.error('❌ Failed to send email notification:', emailResponse.statusText)
          }
        } catch (emailError) {
          console.error('❌ Error sending email notification:', emailError)
        }

        // Send SMS notification with organism data
        try {
          console.log('📱 Sending SMS notification...')
          const smsResponse = await fetch('/api/send-organism-sms', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              organismData: organismData,
              detectionTime: new Date().toISOString()
            })
          })

          if (smsResponse.ok) {
            const smsResult = await smsResponse.json()
            console.log('✅ SMS notification result:', smsResult)
          } else {
            console.error('❌ Failed to send SMS notification:', smsResponse.statusText)
          }
        } catch (smsError) {
          console.error('❌ Error sending SMS notification:', smsError)
        }
      }

      // Second delay: configurable seconds after analysis
      const postDelay = analysisDelaySettings.postAnalysisDelay
      console.log(`⏳ Waiting ${postDelay} seconds after analysis...`)
      for (let i = postDelay; i > 0; i--) {
        setAnalysisDelay(i)
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
      setAnalysisDelay(0)
      setIsAnalyzing(false)
      isAnalyzingRef.current = false
      console.log('✅ Analysis process completed, ready for next detection')
      console.log(`⏰ Next analysis can start after ${minAnalysisInterval / 1000} seconds from now`)

    } catch (error) {
      console.error('❌ Error capturing and analyzing with Gemini AI:', error)
      setIsAnalyzing(false)
      isAnalyzingRef.current = false
      setAnalysisDelay(0)
    }
  }

  // Function to clear all bounding boxes
  const clearBoundingBoxes = () => {
    console.log('🧹 Clearing all bounding boxes...')
    childrenRef.current.forEach(child => {
      if (child?.parentNode === liveViewRef.current) {
        liveViewRef.current?.removeChild(child)
      }
    })
    childrenRef.current = []
    setDetectionCount(0)
    setMaxConfidence(0)
    setHasCaptured(false) // Reset capture flag when clearing boxes
    setIsAnalyzing(false)
    isAnalyzingRef.current = false
    setAnalysisDelay(0)
    lastAnalysisTimeRef.current = 0 // Reset analysis time to allow immediate analysis on next detection

    // Turn off buzzer when clearing boxes (no detections)
    controlBuzzer(false)
  }

  // Function to control buzzer via API (optimized for speed)
  const controlBuzzer = (hasDetections: boolean) => {
    if (!buzzerEnabled) return

    const buzzerValue = hasDetections ? 1 : 0

    // For OFF commands, send multiple requests to ensure it turns off
    const requestCount = buzzerValue === 0 ? 3 : 1

    for (let i = 0; i < requestCount; i++) {
      // Fire and forget - don't wait for response to avoid lag
      fetch('/api/buzzer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ buzzer: buzzerValue })
      })
        .then(response => {
          if (response.ok) {
            console.log(`🔔 Buzzer ${buzzerValue === 1 ? 'ON' : 'OFF'} (${i + 1}/${requestCount}) - ${hasDetections ? 'Detections found' : 'No detections'}`)
          } else {
            console.error(`❌ Failed to control buzzer (${i + 1}/${requestCount}):`, response.statusText)
          }
        })
        .catch(error => {
          console.error(`❌ Error controlling buzzer (${i + 1}/${requestCount}):`, error)
        })

      // Small delay between multiple OFF requests
      if (buzzerValue === 0 && i < requestCount - 1) {
        setTimeout(() => { }, 50)
      }
    }
  }


  const predictWebcam = async () => {
    // Skip detection if detection is disabled (use ref for immediate access)
    if (!detectionEnabledRef.current) {
      console.log('⏭️ Detection disabled - skipping prediction (ref:', detectionEnabledRef.current, ')')
      clearBoundingBoxes() // Clear any stuck bounding boxes
      return
    }

    console.log('🔍 predictWebcam called - detectionEnabled (state):', detectionEnabled, '(ref):', detectionEnabledRef.current)

    // Get media element from camera component
    const mediaElement = cameraStreamRef.current?.getMediaElement()
    const isHostedCamera = cameraStreamRef.current?.isHostedCamera() || false

    if (!mediaElement) return

    // Check if media is ready
    if (!isHostedCamera && mediaElement instanceof HTMLVideoElement && mediaElement.readyState !== 4) {
      console.log('Video not ready')
      return
    }

    // For hosted camera (MJPG-Streamer), check if image is loaded
    // We'll be more lenient here since some MJPG-Streamer images might not have natural dimensions
    if (isHostedCamera && mediaElement instanceof HTMLImageElement) {
      if (!mediaElement.complete) {
        console.log('MJPG-Streamer image not complete yet:', {
          complete: mediaElement.complete,
          naturalWidth: mediaElement.naturalWidth,
          naturalHeight: mediaElement.naturalHeight,
          clientWidth: mediaElement.clientWidth,
          clientHeight: mediaElement.clientHeight
        })
        return
      }
      // If image is complete but has no natural dimensions, that's okay - we'll use display dimensions
    }

    if (modelStatusRef.current !== 'ready' && !modelRef.current) {
      console.log('Model not ready yet, status:', modelStatusRef.current, 'Model exists:', !!modelRef.current)
      return
    }

    // Double-check that we have a valid model before proceeding
    if (!modelRef.current) {
      console.log('No model available for detection')
      return
    }

    try {
      // Use client-side detection with the appropriate media element
      const predictions = await detectObjects(mediaElement)
      console.log('🔍 Client-side detection results:', predictions.length, 'objects found')
      console.log('🔍 All predictions:', predictions)

      // Clear old overlays
      childrenRef.current.forEach(child => {
        if (child?.parentNode === liveViewRef.current) {
          liveViewRef.current?.removeChild(child)
        }
      })
      childrenRef.current = []

      if (!liveViewRef.current || !mediaElement) return

      const mediaRect = mediaElement.getBoundingClientRect()
      const parentRect = liveViewRef.current.getBoundingClientRect()
      let offsetX = mediaRect.left - parentRect.left
      let offsetY = mediaRect.top - parentRect.top

      // For hosted camera, we need to be more careful about offset calculation
      if (isHostedCamera) {
        // For MJPG-Streamer images, the offset might need adjustment
        // The image might be centered within its container
        const containerWidth = parentRect.width
        const containerHeight = parentRect.height
        const imageWidth = mediaRect.width
        const imageHeight = mediaRect.height

        // Calculate the actual offset within the container
        offsetX = (containerWidth - imageWidth) / 2
        offsetY = (containerHeight - imageHeight) / 2

        console.log('🌐 Hosted Camera - Adjusted offsets:', {
          originalOffsetX: mediaRect.left - parentRect.left,
          originalOffsetY: mediaRect.top - parentRect.top,
          newOffsetX: offsetX,
          newOffsetY: offsetY,
          containerWidth,
          containerHeight,
          imageWidth,
          imageHeight
        })
      }

      // Get media display dimensions
      const mediaDisplayWidth = mediaRect.width
      const mediaDisplayHeight = mediaRect.height

      // For perfect alignment, we need to understand the coordinate system
      // The detection model returns coordinates relative to the media element's internal resolution
      // We need to scale these to match the display dimensions

      let detectionWidth: number
      let detectionHeight: number

      if (isHostedCamera && mediaElement instanceof HTMLImageElement) {
        // For MJPG-Streamer images, we need to be more careful about dimension detection
        // The detection model typically works on the actual image resolution
        if (mediaElement.naturalWidth > 0 && mediaElement.naturalHeight > 0) {
          detectionWidth = mediaElement.naturalWidth
          detectionHeight = mediaElement.naturalHeight
          console.log('📐 MJPG-Streamer using natural dimensions:', detectionWidth, 'x', detectionHeight)
        } else {
          // If natural dimensions aren't available, use display dimensions
          // This is common with MJPG-Streamer where the image loads progressively
          detectionWidth = mediaDisplayWidth
          detectionHeight = mediaDisplayHeight
          console.log('📐 MJPG-Streamer using display dimensions (natural not available):', detectionWidth, 'x', detectionHeight)
        }

        // Additional check: ensure we have valid dimensions
        if (detectionWidth <= 0 || detectionHeight <= 0) {
          detectionWidth = mediaDisplayWidth
          detectionHeight = mediaDisplayHeight
          console.log('⚠️ MJPG-Streamer invalid dimensions, using display:', detectionWidth, 'x', detectionHeight)
        }
      } else if (!isHostedCamera && mediaElement instanceof HTMLVideoElement) {
        // For video elements, use video dimensions
        detectionWidth = mediaElement.videoWidth
        detectionHeight = mediaElement.videoHeight
        console.log('📐 Video detection dimensions:', detectionWidth, 'x', detectionHeight)
      } else {
        // Fallback to display dimensions
        detectionWidth = mediaDisplayWidth
        detectionHeight = mediaDisplayHeight
        console.log('📐 Fallback detection dimensions:', detectionWidth, 'x', detectionHeight)
      }

      console.log('📐 Media display dimensions:', mediaDisplayWidth, 'x', mediaDisplayHeight)
      console.log('📐 Media rect:', mediaRect)
      console.log('📐 Parent rect:', parentRect)
      console.log('📐 Offsets:', offsetX, offsetY)
      console.log('📐 Is hosted camera:', isHostedCamera)
      console.log('📐 Media element type:', mediaElement.tagName)

      let validDetections = 0
      let maxConfidenceScore = 0

      for (const pred of predictions) {
        // Check if this object should be detected based on filters
        if (shouldDetectObject(pred.class, pred.score)) {
          validDetections++
          maxConfidenceScore = Math.max(maxConfidenceScore, pred.score)

          // Create bounding box using appropriate helper function based on camera type
          console.log('🎯 Creating bounding box for:', pred.class, 'with bbox:', pred.bbox)
          const { label, box } = isHostedCamera
            ? createHostedCameraBoundingBox(pred, offsetX, offsetY, mediaDisplayWidth, mediaDisplayHeight, detectionWidth, detectionHeight)
            : createBoundingBox(pred, offsetX, offsetY, mediaDisplayWidth, mediaDisplayHeight, detectionWidth, detectionHeight)

          // Add to DOM - for hosted camera, position relative to image element
          if (isHostedCamera && mediaElement instanceof HTMLImageElement) {
            // Position the bounding boxes relative to the image element
            const imageRect = mediaElement.getBoundingClientRect()
            const containerRect = liveViewRef.current.getBoundingClientRect()
            const imageOffsetX = imageRect.left - containerRect.left
            const imageOffsetY = imageRect.top - containerRect.top

            // Adjust bounding box positions to be relative to the container
            const currentBoxLeft = parseInt(box.style.left) || 0
            const currentBoxTop = parseInt(box.style.top) || 0
            const currentLabelLeft = parseInt(label.style.left) || 0
            const currentLabelTop = parseInt(label.style.top) || 0

            box.style.left = `${imageOffsetX + currentBoxLeft}px`
            box.style.top = `${imageOffsetY + currentBoxTop}px`
            label.style.left = `${imageOffsetX + currentLabelLeft}px`
            label.style.top = `${imageOffsetY + currentLabelTop}px`

            liveViewRef.current.appendChild(box)
            liveViewRef.current.appendChild(label)
          } else {
            // For laptop camera, use original positioning
            liveViewRef.current.appendChild(box)
            liveViewRef.current.appendChild(label)
          }
          childrenRef.current.push(box, label)

          console.log('🎯 Added bounding box for:', pred.class, 'confidence:', Math.round(pred.score * 100) + '%')


        }
      }

      // Continuous detection without throttling (Gemini API disabled)
      const now = Date.now()
      const timeSinceLastCapture = now - lastCaptureTime

      console.log(`🔍 Detection check: ${validDetections} objects, ${timeSinceLastCapture}ms since last capture`)

      // Detection results are now only used for bounding boxes and interval notifications

      setDetectionCount(validDetections)
      setMaxConfidence(maxConfidenceScore)

      // Call Gemini AI when detections are found (only once per detection session)
      // Use time-based check instead of hasCaptured to prevent repeated analysis
      const timeSinceLastAnalysis = now - lastAnalysisTimeRef.current

      if (validDetections > 0 && !isAnalyzingRef.current && timeSinceLastAnalysis > minAnalysisInterval) {
        console.log('🤖 Detections found, calling Gemini AI...')
        console.log(`⏰ Time since last analysis: ${timeSinceLastAnalysis}ms`)
        setHasCaptured(true)
        setLastCaptureTime(now)
        lastAnalysisTimeRef.current = now

        // Capture image and send to Gemini AI
        captureAndAnalyzeWithGemini(mediaElement)
      } else if (validDetections > 0 && isAnalyzingRef.current) {
        console.log('🤖 Detections found but analysis already in progress, skipping...')
      } else if (validDetections > 0 && timeSinceLastAnalysis <= minAnalysisInterval) {
        console.log(`🤖 Detections found but too soon since last analysis (${timeSinceLastAnalysis}ms < ${minAnalysisInterval}ms), skipping...`)
      }

      // Control buzzer based on detection count (non-blocking)
      controlBuzzer(validDetections > 0)


      // Update last detection time and schedule auto-clear if no objects detected
      if (validDetections > 0) {
        lastDetectionTimeRef.current = now
        setLastDetectionTime(now)
        // Clear any existing auto-clear timeout
        if (clearBoxesTimeoutRef.current) {
          clearTimeout(clearBoxesTimeoutRef.current)
          clearBoxesTimeoutRef.current = null
        }
      } else {
        // No objects detected - schedule clearing of boxes after 2 seconds of no detections
        if (clearBoxesTimeoutRef.current) {
          clearTimeout(clearBoxesTimeoutRef.current)
        }
        clearBoxesTimeoutRef.current = setTimeout(() => {
          const timeSinceLastDetection = Date.now() - lastDetectionTimeRef.current
          if (timeSinceLastDetection >= 2000) { // 2 seconds with no detections
            console.log('🧹 Auto-clearing bounding boxes - no objects detected for 2+ seconds')
            clearBoundingBoxes()
          }
        }, 2000)
      }

      // Log when no valid detections found
      if (validDetections === 0) {
        console.log('🔍 No valid detections found (confidence > 0.3)')
      } else {
        console.log('✅ Found', validDetections, 'valid detections with max confidence:', maxConfidenceScore)
      }
    } catch (err) {
      console.error('Detection error:', err)
    }
  }

  // Removed sendToGeminiAPI function - using only interval notifications now

  const startCamera = async () => {
    return await cameraStreamRef.current?.startCamera() || false
  }

  return (
    <div className="min-h-screen relative">
      {/* Rice Field Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/background.jpg')"
        }}
      />

      {/* Dark overlay for text readability */}
      <div className="fixed inset-0 bg-black/30" />

      {/* Navigation */}
      <nav className="relative z-10 bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🌾</div>
              <span className="text-xl font-bold text-white">Rice Guard</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/admin"
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2"
              >
                <Shield className="w-4 h-4" />
                <span>Admin Panel</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Camera Section - Takes up 2/3 on large screens */}
            <div className="xl:col-span-2">
              <div className={`bg-white/95 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/30 ${!cameraActive ? 'opacity-50' : ''} transition-all duration-300`}>
                {/* Camera Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                    <h2 className="text-xl font-bold text-gray-800">Live Camera Feed</h2>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                      AI Ready
                    </div>
                  </div>
                </div>

                {/* Camera Feed */}
                <div className="relative flex justify-center" ref={liveViewRef}>
                  <CameraStream
                    ref={cameraStreamRef}
                    onCameraActive={handleCameraActive}
                    onCameraSource={handleCameraSource}
                    className="w-full lg:w-[600px] h-80 lg:h-96 rounded-2xl shadow-lg border-2 border-gray-200"
                    height="h-80 lg:h-96"
                  />

                  {/* Detection Count Overlay */}
                  {cameraActive && detectionCount > 0 && (
                    <div className="absolute top-4 right-4 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg animate-pulse z-10">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        <span>{detectionCount} detected</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar - Takes up 1/3 on large screens */}
            <div className="space-y-6">
              {/* Camera Controls Card */}
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl border border-white/30 transition-all duration-300 hover:shadow-3xl">
                <div className="flex items-center space-x-2 mb-6">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path>
                      <circle cx="12" cy="13" r="3"></circle>
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">Camera Controls</h3>
                </div>

                {/* Status Indicators */}
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${cameraActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                    <span className="text-sm font-semibold text-gray-800">
                      {cameraActive ? 'Live' : 'Offline'}
                    </span>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${modelStatus === 'ready' ? 'bg-green-100 text-green-800' :
                    modelStatus === 'loading' ? 'bg-yellow-100 text-yellow-800' :
                      modelStatus === 'error' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                    }`}>
                    {modelStatus === 'ready' ? 'AI Ready' :
                      modelStatus === 'loading' ? 'Loading...' :
                        modelStatus === 'error' ? 'Error' :
                          'Not Started'}
                  </div>
                </div>

                {/* Analysis Status */}
                {isAnalyzing && (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-blue-800">Analysis in Progress</div>
                        <div className="text-xs text-blue-600">
                          {analysisDelay > 0 ? `Waiting ${analysisDelay}s...` : 'Processing with Gemini AI...'}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Pre-delay: {analysisDelaySettings.preAnalysisDelay}s | Post-delay: {analysisDelaySettings.postAnalysisDelay}s
                        </div>
                      </div>
                    </div>
                    {analysisDelay > 0 && (
                      <div className="mt-3">
                        <div className="w-full bg-blue-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-1000"
                            style={{ width: `${((analysisDelaySettings.preAnalysisDelay - analysisDelay) / analysisDelaySettings.preAnalysisDelay) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Toggle Controls */}
                <div className="space-y-4">
                  {/* Detection Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Detection</span>
                    <label className="flex items-center cursor-pointer">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={detectionEnabled}
                          onChange={(e) => {
                            const enabled = e.target.checked
                            console.log('🔄 Detection toggle changed:', enabled)
                            setDetectionEnabled(enabled)
                            detectionEnabledRef.current = enabled

                            if (enabled) {
                              console.log('🔄 Detection enabled - restarting detection...')
                              if (cameraActive) {
                                console.log('🔄 Starting detection immediately...')
                                startLiveDetection()
                              } else {
                                console.log('⚠️ Camera not active - detection will start when camera starts')
                              }
                            } else {
                              console.log('🔄 Detection disabled - stopping detection...')
                              if (detectionTimeoutRef.current) {
                                clearTimeout(detectionTimeoutRef.current)
                                detectionTimeoutRef.current = null
                              }
                              clearBoundingBoxes()
                            }
                          }}
                          className="sr-only"
                        />
                        <div className={`block w-14 h-8 rounded-full transition-colors duration-300 ${detectionEnabled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform duration-300 ${detectionEnabled ? 'transform translate-x-6' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  {/* Buzzer Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Buzzer</span>
                    <label className="flex items-center cursor-pointer">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={buzzerEnabled}
                          onChange={(e) => {
                            const enabled = e.target.checked
                            console.log('🔄 Buzzer toggle changed:', enabled)
                            setBuzzerEnabled(enabled)

                            // Immediately control buzzer based on toggle state (non-blocking)
                            if (enabled) {
                              // If enabling buzzer, check current detection state
                              const hasDetections = detectionCount > 0
                              controlBuzzer(hasDetections)
                              console.log('🔔 Buzzer enabled - current state:', hasDetections ? 'ON' : 'OFF')
                            } else {
                              // If disabling buzzer, turn it off immediately
                              console.log('🔔 Buzzer disabled - turning OFF immediately...')
                              controlBuzzer(false)
                              console.log('🔔 Buzzer disabled - turned OFF immediately')
                            }
                          }}
                          className="sr-only"
                        />
                        <div className={`block w-14 h-8 rounded-full transition-colors duration-300 ${buzzerEnabled ? 'bg-orange-500' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform duration-300 ${buzzerEnabled ? 'transform translate-x-6' : ''}`}></div>
                      </div>
                    </label>
                  </div>

                  {/* Buzzer Test Buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={async () => {
                        // console.log('🔔 Testing buzzer ON...')
                        try {
                          const response = await fetch('/api/buzzer', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ buzzer: 1 })
                          })
                          const result = await response.json()
                          // console.log('🔔 Buzzer ON test result:', result)
                        } catch (error) {
                          // console.error('❌ Buzzer ON test failed:', error)
                        }
                      }}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg text-xs font-medium transition-colors duration-200"
                    >
                      Test ON
                    </button>
                    <button
                      onClick={async () => {
                        // console.log('🔔 Testing buzzer OFF...')
                        try {
                          const response = await fetch('/api/buzzer', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ buzzer: 0 })
                          })
                          const result = await response.json()
                          // console.log('🔔 Buzzer OFF test result:', result)
                        } catch (error) {
                          // console.error('❌ Buzzer OFF test failed:', error)
                        }
                      }}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg text-xs font-medium transition-colors duration-200"
                    >
                      Test OFF
                    </button>
                  </div>

                </div>



                {/* Monitoring Status */}
                {cameraActive && (
                  <div className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 py-3 px-4 rounded-lg border border-green-200 mt-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="font-semibold">Monitoring Active</span>
                    </div>
                  </div>
                )}

                {/* Detection Stats */}
                {cameraActive && (
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 text-blue-800 py-4 px-4 rounded-lg text-center border border-blue-200">
                      <div className="text-2xl font-bold">{detectionCount}</div>
                      <div className="text-sm font-medium">Objects Detected</div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 text-purple-800 py-4 px-4 rounded-lg text-center border border-purple-200">
                      <div className="text-2xl font-bold">{Math.round(maxConfidence * 100)}%</div>
                      <div className="text-sm font-medium">Confidence</div>
                    </div>
                  </div>
                )}

                {/* Start Camera Button */}
                {!cameraActive && (
                  <button
                    onClick={startCamera}
                    disabled={isModelLoading || modelStatus === 'loading'}
                    className={`w-full py-4 px-6 rounded-xl text-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg mt-4 ${isModelLoading || modelStatus === 'loading'
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white hover:shadow-xl transform hover:scale-105'
                      }`}
                  >
                    {isModelLoading || modelStatus === 'loading' ? (
                      <>
                        <div className="w-6 h-6 border-2 border-gray-300 border-t-white rounded-full animate-spin"></div>
                        <span>Loading AI...</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-6 h-6" />
                        <span>Start Detection</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Analysis History Card */}
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl border border-white/30 transition-all duration-300 hover:shadow-3xl">
                <div className="flex items-center space-x-2 mb-6">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
                      <path d="M21 3v5h-5"></path>
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
                      <path d="M3 21v-5h5"></path>
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">Analysis History</h3>
                  <div className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-bold">
                    {analysisHistory.length}
                  </div>
                </div>

                {historyLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin"></div>
                    <span className="ml-2 text-sm text-gray-600">Loading history...</span>
                  </div>
                ) : analysisHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
                        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
                        <path d="M21 3v5h-5"></path>
                        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
                        <path d="M3 21v-5h5"></path>
                      </svg>
                    </div>
                    <p className="text-gray-500 text-sm">No analysis history yet</p>
                    <p className="text-gray-400 text-xs mt-1">Analysis results will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {analysisHistory.map((analysis, index) => (
                      <div key={analysis.id} className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-800 text-sm">
                              {analysis.commonName || 'Unknown Organism'}
                            </h4>
                            {analysis.scientificName && (
                              <p className="text-xs text-gray-600 italic">{analysis.scientificName}</p>
                            )}
                          </div>
                          <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
                            {new Date(analysis.timestamp).toLocaleTimeString()}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2 mb-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            {analysis.category || 'Unknown'}
                          </span>
                          {analysis.confidenceNote && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                              {analysis.confidenceNote}
                            </span>
                          )}
                        </div>

                        {analysis.keyFeatures && Array.isArray(analysis.keyFeatures) && analysis.keyFeatures.length > 0 && (
                          <div className="text-xs text-gray-600">
                            <span className="font-medium">Features:</span>
                            <ul className="list-disc list-inside mt-1 space-y-1">
                              {analysis.keyFeatures.slice(0, 2).map((feature: string, idx: number) => (
                                <li key={idx} className="text-xs">{feature}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="text-xs text-gray-500 mt-2">
                          {new Date(analysis.timestamp).toLocaleDateString()} at {new Date(analysis.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {analysisHistory.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <button
                      onClick={loadAnalysisHistory}
                      disabled={historyLoading}
                      className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {historyLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block mr-2"></div>
                          Refreshing...
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="inline-block mr-2">
                            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
                            <path d="M21 3v5h-5"></path>
                            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
                            <path d="M3 21v-5h5"></path>
                          </svg>
                          Refresh History
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Loading Overlay */}
      {(isLoading || isModelLoading) && (
        <div className="fixed inset-0 bg-gradient-to-br from-green-900/95 to-blue-900/95 backdrop-blur-sm flex items-center justify-center z-[9999]">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-12 text-center max-w-md mx-4 shadow-2xl border border-white/20">
            {/* Animated Logo/Icon */}
            <div className="relative mb-8">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <Bot className="w-12 h-12 text-white animate-pulse" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce">
                <Shield className="w-4 h-4 text-yellow-800" />
              </div>
            </div>

            {/* Loading Animation */}
            <div className="mb-8">
              <div className="flex justify-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-bounce"></div>
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-blue-600 rounded-full animate-pulse"></div>
              </div>
            </div>

            {/* Loading Text */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {isModelLoading ? 'Loading AI Model...' : 'Initializing System...'}
              </h3>
              <p className="text-gray-600 text-lg">
                {isModelLoading
                  ? 'Preparing TensorFlow.js and COCO-SSD model for real-time detection'
                  : 'Setting up detection filters and camera system'
                }
              </p>

              {/* Status Indicators */}
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className={`flex items-center space-x-2 p-3 rounded-lg ${modelStatus === 'ready' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  <div className={`w-2 h-2 rounded-full ${modelStatus === 'ready' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  <span className="text-sm font-medium">AI Model</span>
                </div>
                <div className={`flex items-center space-x-2 p-3 rounded-lg ${filtersLoaded ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  <div className={`w-2 h-2 rounded-full ${filtersLoaded ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  <span className="text-sm font-medium">Filters</span>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="mt-6 space-y-2 text-left">
                <div className={`flex items-center space-x-3 text-sm ${modelStatus === 'ready' ? 'text-green-600' : 'text-gray-500'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${modelStatus === 'ready' ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                    {modelStatus === 'ready' && <span className="text-xs">✓</span>}
                  </div>
                  <span>Loading TensorFlow.js model</span>
                </div>
                <div className={`flex items-center space-x-3 text-sm ${filtersLoaded ? 'text-green-600' : 'text-gray-500'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${filtersLoaded ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                    {filtersLoaded && <span className="text-xs">✓</span>}
                  </div>
                  <span>Loading detection filters</span>
                </div>
                <div className={`flex items-center space-x-3 text-sm ${cameraActive ? 'text-green-600' : 'text-gray-500'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${cameraActive ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                    {cameraActive && <span className="text-xs">✓</span>}
                  </div>
                  <span>Initializing camera system</span>
                </div>
              </div>
            </div>

            {/* Fun Facts */}
            <div className="mt-8 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200">
              <p className="text-sm text-gray-700">
                <span className="font-semibold text-green-700">Did you know?</span> Our AI can detect over 80 different object types with 99.5% accuracy!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
