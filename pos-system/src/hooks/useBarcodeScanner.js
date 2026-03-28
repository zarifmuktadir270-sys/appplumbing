import { useEffect, useRef } from 'react'

export function useBarcodeScanner(onScan) {
  const buffer = useRef('')
  const lastKeyTime = useRef(0)

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if the user is typing in an input or textarea
      const target = e.target
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
      }

      const currentTime = Date.now()

      if (currentTime - lastKeyTime.current > 100) {
        buffer.current = ''
      }

      lastKeyTime.current = currentTime

      if (e.key === 'Enter') {
        if (buffer.current.length > 0) {
          onScan(buffer.current)
          buffer.current = ''
          e.preventDefault()
        }
      } else if (e.key.length === 1) {
        buffer.current += e.key
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onScan])
}
