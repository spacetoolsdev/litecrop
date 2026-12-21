interface LitecropPointerDragContext {
    event: PointerEvent
    dx: number
    dy: number
}

interface LitecropPointerDragHandlers {
    onMove: (ctx: LitecropPointerDragContext) => void
    onEnd?: (unmounted: boolean) => void
}

export const useLitecropPointerDrag = () => {
    const { viewScale, isInteracting } = useLitecropState()

    let activePointerId: number | null = null
    let startX = 0
    let startY = 0
    let currentHandlers: LitecropPointerDragHandlers | null = null

    const onPointerMove = (event: PointerEvent) => {
        if (activePointerId === null || event.pointerId !== activePointerId || !currentHandlers) return
        const scale = Math.max(0.05, viewScale.value)
        currentHandlers.onMove({
            event,
            dx: (event.clientX - startX) / scale,
            dy: (event.clientY - startY) / scale
        })
    }

    const cleanupListeners = () => {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerup', onPointerUp)
        window.removeEventListener('pointercancel', onPointerUp)
    }

    const finishDrag = (unmounted: boolean) => {
        const handlers = currentHandlers
        activePointerId = null
        currentHandlers = null
        isInteracting.value = false
        cleanupListeners()
        handlers?.onEnd?.(unmounted)
    }

    const onPointerUp = (event: PointerEvent) => {
        if (activePointerId === null || event.pointerId !== activePointerId) return
        finishDrag(false)
    }

    const startDrag = (event: PointerEvent, handlers: LitecropPointerDragHandlers) => {
        if (event.button !== 0 && event.pointerType === 'mouse') return
        event.preventDefault()
        event.stopPropagation()

        if (activePointerId !== null) {
            finishDrag(true)
        }

        activePointerId = event.pointerId
        startX = event.clientX
        startY = event.clientY
        currentHandlers = handlers
        isInteracting.value = true

        window.addEventListener('pointermove', onPointerMove)
        window.addEventListener('pointerup', onPointerUp)
        window.addEventListener('pointercancel', onPointerUp)
    }

    onBeforeUnmount(() => {
        if (activePointerId !== null) finishDrag(true)
        else cleanupListeners()
    })

    return { startDrag }
}