import {
    LITECROP_MAX_ZOOM_MULTIPLIER,
    LITECROP_MIN_ZOOM_MULTIPLIER,
    LITECROP_ZOOM_STEP
} from '../utils/litecropConstants'
import { calculateLitecropFitScale, clampLitecrop } from '../utils/litecropGeometry'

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
            if (workspaceRef.value) {
                observer.observe(workspaceRef.value)
            }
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
            if (observer) {
                observer.disconnect()
                observer = null
            }
        })
    }

    const zoomIn = () => {
        zoomMultiplier.value = clampLitecrop(
            Number((zoomMultiplier.value + LITECROP_ZOOM_STEP).toFixed(2)),
            LITECROP_MIN_ZOOM_MULTIPLIER,
            LITECROP_MAX_ZOOM_MULTIPLIER
        )
    }

    const zoomOut = () => {
        zoomMultiplier.value = clampLitecrop(
            Number((zoomMultiplier.value - LITECROP_ZOOM_STEP).toFixed(2)),
            LITECROP_MIN_ZOOM_MULTIPLIER,
            LITECROP_MAX_ZOOM_MULTIPLIER
        )
    }

    const resetZoom = () => {
        zoomMultiplier.value = 1
    }

    return {
        fitScale,
        zoomMultiplier,
        viewScale,
        viewZoomPercent,
        updateFitScale,
        observeWorkspace,
        zoomIn,
        zoomOut,
        resetZoom
    }
}