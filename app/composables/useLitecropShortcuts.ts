import { clampLitecrop } from '../utils/litecropGeometry'

export const useLitecropShortcuts = () => {
    const state = useLitecropState()
    const {
        loadFile,
        setCropMode,
        applyCrop,
        undo,
        redo,
        scheduleSizeEstimate
    } = useLitecropImage()

    const handlePaste = (event: ClipboardEvent) => {
        const clipboardData = event.clipboardData
        if (!clipboardData) return

        if (clipboardData.files && clipboardData.files.length > 0) {
            const imageFile = Array.from(clipboardData.files).find(file => file.type.startsWith('image/'))
            if (imageFile) {
                event.preventDefault()
                loadFile(imageFile, 'paste')
                return
            }
        }

        if (clipboardData.items) {
            for (const item of Array.from(clipboardData.items)) {
                if (item.type.startsWith('image/')) {
                    const blob = item.getAsFile()
                    if (blob) {
                        event.preventDefault()
                        loadFile(blob, 'paste')
                        return
                    }
                }
            }
        }
    }

    const handleKeydown = (event: KeyboardEvent) => {
        if (!state.hasImage.value) return

        const activeTag = document.activeElement?.tagName ?? ''
        const isInputFocused = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT'
        const hasModifier = event.ctrlKey || event.metaKey

        if (hasModifier && !isInputFocused) {
            const key = event.key.toLowerCase()
            if (key === 'z' && event.shiftKey) {
                event.preventDefault()
                redo()
                return
            }
            if (key === 'z') {
                event.preventDefault()
                undo()
                return
            }
            if (key === 'y') {
                event.preventDefault()
                redo()
                return
            }
        }

        if (event.key === 'Enter' && state.cropMode.value && !isInputFocused) {
            event.preventDefault()
            applyCrop()
            return
        }

        if (event.key === 'Escape' && state.cropMode.value) {
            event.preventDefault()
            if (state.cropRect.value) {
                state.cropRect.value = null
            } else {
                setCropMode(false)
            }
            return
        }

        if (isInputFocused || hasModifier || event.altKey) return

        if (event.key.toLowerCase() === 'c') {
            event.preventDefault()
            setCropMode(!state.cropMode.value)
            return
        }

        const step = event.shiftKey ? 10 : 1
        const isArrow =
            event.key === 'ArrowLeft' ||
            event.key === 'ArrowRight' ||
            event.key === 'ArrowUp' ||
            event.key === 'ArrowDown'

        if (!isArrow) return
        event.preventDefault()

        if (state.cropMode.value && state.cropRect.value) {
            const bounds = state.visibleBounds.value
            const current = state.cropRect.value
            const maxLeft = Math.max(bounds.left, bounds.right - current.w)
            const maxTop = Math.max(bounds.top, bounds.bottom - current.h)

            let nextX = current.x
            let nextY = current.y

            if (event.key === 'ArrowLeft') nextX -= step
            if (event.key === 'ArrowRight') nextX += step
            if (event.key === 'ArrowUp') nextY -= step
            if (event.key === 'ArrowDown') nextY += step

            state.cropRect.value = {
                ...current,
                x: Math.round(clampLitecrop(nextX, bounds.left, maxLeft)),
                y: Math.round(clampLitecrop(nextY, bounds.top, maxTop))
            }
            return
        }

        if (event.key === 'ArrowLeft') state.imgX.value -= step
        if (event.key === 'ArrowRight') state.imgX.value += step
        if (event.key === 'ArrowUp') state.imgY.value -= step
        if (event.key === 'ArrowDown') state.imgY.value += step
        scheduleSizeEstimate()
    }

    onMounted(() => {
        window.addEventListener('paste', handlePaste)
        window.addEventListener('keydown', handleKeydown)
    })

    onBeforeUnmount(() => {
        window.removeEventListener('paste', handlePaste)
        window.removeEventListener('keydown', handleKeydown)
    })
}