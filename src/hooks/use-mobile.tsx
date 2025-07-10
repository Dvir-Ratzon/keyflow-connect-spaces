import * as React from "react"

const BREAKPOINTS = {
  smallPhone: 375,
  phone: 768,
  largePhone: 1024,
} as const

interface DeviceInfo {
  isMobile: boolean
  isSmallPhone: boolean
  isLargePhone: boolean
  isTablet: boolean
  width: number
  height: number
  aspectRatio: number
  orientation: 'portrait' | 'landscape'
  viewportHeight: number
  safeAreaTop: number
  safeAreaBottom: number
}

export function useDeviceInfo(): DeviceInfo {
  const [deviceInfo, setDeviceInfo] = React.useState<DeviceInfo>(() => {
    if (typeof window === 'undefined') {
      return {
        isMobile: false,
        isSmallPhone: false,
        isLargePhone: false,
        isTablet: false,
        width: 1024,
        height: 768,
        aspectRatio: 1.33,
        orientation: 'landscape',
        viewportHeight: 768,
        safeAreaTop: 0,
        safeAreaBottom: 0,
      }
    }

    const width = window.innerWidth
    const height = window.innerHeight
    const aspectRatio = width / height
    
    // Calculate safe areas (for iOS devices with notch/home indicator)
    const getComputedStyleValue = (property: string): number => {
      if (typeof getComputedStyle !== 'undefined') {
        const value = getComputedStyle(document.documentElement).getPropertyValue(property)
        return parseInt(value) || 0
      }
      return 0
    }

    const safeAreaTop = getComputedStyleValue('--safe-area-inset-top') || 
                       (navigator.userAgent.includes('iPhone') && height >= 812 ? 44 : 0)
    const safeAreaBottom = getComputedStyleValue('--safe-area-inset-bottom') || 
                          (navigator.userAgent.includes('iPhone') && height >= 812 ? 34 : 0)

    // Calculate effective viewport height
    const viewportHeight = height - safeAreaTop - safeAreaBottom

    return {
      isMobile: width < BREAKPOINTS.phone,
      isSmallPhone: width < BREAKPOINTS.smallPhone,
      isLargePhone: width >= BREAKPOINTS.phone && width < BREAKPOINTS.largePhone,
      isTablet: width >= BREAKPOINTS.largePhone,
      width,
      height,
      aspectRatio,
      orientation: width > height ? 'landscape' : 'portrait',
      viewportHeight,
      safeAreaTop,
      safeAreaBottom,
    }
  })

  React.useEffect(() => {
    const updateDeviceInfo = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const aspectRatio = width / height
      
      // Calculate safe areas
      const getComputedStyleValue = (property: string): number => {
        if (typeof getComputedStyle !== 'undefined') {
          const value = getComputedStyle(document.documentElement).getPropertyValue(property)
          return parseInt(value) || 0
        }
        return 0
      }

      const safeAreaTop = getComputedStyleValue('--safe-area-inset-top') || 
                         (navigator.userAgent.includes('iPhone') && height >= 812 ? 44 : 0)
      const safeAreaBottom = getComputedStyleValue('--safe-area-inset-bottom') || 
                            (navigator.userAgent.includes('iPhone') && height >= 812 ? 34 : 0)

      const viewportHeight = height - safeAreaTop - safeAreaBottom

      setDeviceInfo({
        isMobile: width < BREAKPOINTS.phone,
        isSmallPhone: width < BREAKPOINTS.smallPhone,
        isLargePhone: width >= BREAKPOINTS.phone && width < BREAKPOINTS.largePhone,
        isTablet: width >= BREAKPOINTS.largePhone,
        width,
        height,
        aspectRatio,
        orientation: width > height ? 'landscape' : 'portrait',
        viewportHeight,
        safeAreaTop,
        safeAreaBottom,
      })
    }

    const mediaQuery = window.matchMedia('(orientation: portrait)')
    const resizeObserver = new ResizeObserver(updateDeviceInfo)
    
    mediaQuery.addEventListener('change', updateDeviceInfo)
    resizeObserver.observe(document.documentElement)
    window.addEventListener('resize', updateDeviceInfo)
    
    return () => {
      mediaQuery.removeEventListener('change', updateDeviceInfo)
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateDeviceInfo)
    }
  }, [])

  return deviceInfo
}

// Backwards compatibility
export function useIsMobile() {
  const { isMobile } = useDeviceInfo()
  return isMobile
}
