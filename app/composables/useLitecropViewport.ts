export const useLitecropViewport = () => {
    const {
        canvasWidth,
        canvasHeight,
        fitScale,
        zoomMultiplier,
        viewScale,
        viewZoomPercent
    } = useLitecropState()

    const updateFitScale = (containerWidth: number, containerHeight: number) => {
        if (!import.meta.client) return
        const padding = window.innerWidth < 768 ? 32 : 72
        const availW = Math.max(100, containerWidth - padding)
        const availH = Math.max(100, containerHeight - padding)

        fitScale.value = calculateLitecropFitScale(
            availW,
            availH,
            canvasWidth.value,
            canvasHeight.value
        )
    }

    const observeWorkspace = (workspaceRef: Ref<HTMLElement | null>) => {
        let observer: ResizeObserver | null = null

        const measure = () => {
            const el = workspaceRef.value
            if (!el) return
            updateFitScale(el.clientWidth, el.clientHeight)
        }

        onMounted(() => {
            if (typeof ResizeObserver === 'undefined') return
            observer = new ResizeObserver(measure)
            if (workspaceRef.value) observer.observe(workspaceRef.value)
            measure()
        })

        watch([canvasWidth, canvasHeight], () => {
            if (import.meta.client) measure()
        })

        watch(workspaceRef, (nextEl, prevEl) => {
            if (!observer) return
            if (prevEl) observer.unobserve(prevEl)
            if (nextEl) {
                observer.observe(nextEl)
                measure()
            }
        })

        onBeforeUnmount(() => {
            observer?.disconnect()
            observer = null
        })
    }

    const adjustZoom = (delta: number) => {
        zoomMultiplier.value = clampLitecrop(
            Number((zoomMultiplier.value + delta).toFixed(2)),
            LITECROP_MIN_ZOOM_MULTIPLIER,
            LITECROP_MAX_ZOOM_MULTIPLIER
        )
    }

    const zoomIn = () => adjustZoom(LITECROP_ZOOM_STEP)
    const zoomOut = () => adjustZoom(-LITECROP_ZOOM_STEP)

    const resetZoom = () => {
        zoomMultiplier.value = 1
    }

    return {
        zoomMultiplier,
        viewScale,
        viewZoomPercent,
        observeWorkspace,
        zoomIn,
        zoomOut,
        resetZoom
    }
}