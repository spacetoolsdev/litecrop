const ARROW_DELTAS: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1]
}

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
        const activeTag = document.activeElement?.tagName ?? ''
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return

        const clipboardData = event.clipboardData
        if (!clipboardData) return

        const imageFile = Array.from(clipboardData.files ?? []).find(file => file.type.startsWith('image/'))
        if (imageFile) {
            event.preventDefault()
            loadFile(imageFile, 'paste')
            return
        }

        const imageItem = Array.from(clipboardData.items ?? []).find(item => item.type.startsWith('image/'))
        const blob = imageItem?.getAsFile()
        if (blob) {
            event.preventDefault()
            loadFile(blob, 'paste')
        }
    }

    const handleKeydown = (event: KeyboardEvent) => {
        if (!state.hasImage.value) return

        const activeTag = document.activeElement?.tagName ?? ''
        const isInputFocused = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT'
        const hasModifier = event.ctrlKey || event.metaKey

        if (hasModifier && !isInputFocused) {
            const key = event.key.toLowerCase()
            if ((key === 'z' && event.shiftKey) || key === 'y') {
                event.preventDefault()
                redo()
                return
            }
            if (key === 'z') {
                event.preventDefault()
                undo()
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
            if (state.cropRect.value) state.cropRect.value = null
            else setCropMode(false)
            return
        }

        if (isInputFocused || hasModifier || event.altKey) return

        if (event.key.toLowerCase() === 'c') {
            event.preventDefault()
            setCropMode(!state.cropMode.value)
            return
        }

        const delta = ARROW_DELTAS[event.key]
        if (!delta) return
        event.preventDefault()

        const step = event.shiftKey ? 10 : 1
        const dx = delta[0] * step
        const dy = delta[1] * step

        if (state.cropMode.value && state.cropRect.value) {
            const bounds = state.visibleBounds.value
            const current = state.cropRect.value
            const maxLeft = Math.max(bounds.left, bounds.right - current.w)
            const maxTop = Math.max(bounds.top, bounds.bottom - current.h)

            state.cropRect.value = {
                ...current,
                x: Math.round(clampLitecrop(current.x + dx, bounds.left, maxLeft)),
                y: Math.round(clampLitecrop(current.y + dy, bounds.top, maxTop))
            }
            return
        }

        state.imgX.value += dx
        state.imgY.value += dy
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