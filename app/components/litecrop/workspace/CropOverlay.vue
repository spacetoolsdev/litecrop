<script setup lang="ts">
import type { LitecropCropHandle, LitecropRect } from '../../../types/litecrop'

const { t } = useI18n()
const { showToast } = useLitecropToast()

const {
    cropRect,
    activeCropRatio,
    visibleBounds,
    imgWidth,
    imgHeight,
    naturalWidth,
    naturalHeight,
    viewScale,
    isInteracting
} = useLitecropState()

const overlayRef = useTemplateRef<HTMLElement>('overlay')

const handles: Array<{ key: LitecropCropHandle; positionClass: string }> = [
    { key: 'nw', positionClass: '-top-[5px] -left-[5px] cursor-nwse-resize' },
    { key: 'n', positionClass: '-top-[5px] left-[calc(50%-5px)] cursor-ns-resize' },
    { key: 'ne', positionClass: '-top-[5px] -right-[5px] cursor-nesw-resize' },
    { key: 'e', positionClass: 'top-[calc(50%-5px)] -right-[5px] cursor-ew-resize' },
    { key: 'se', positionClass: '-bottom-[5px] -right-[5px] cursor-nwse-resize' },
    { key: 's', positionClass: '-bottom-[5px] left-[calc(50%-5px)] cursor-ns-resize' },
    { key: 'sw', positionClass: '-bottom-[5px] -left-[5px] cursor-nesw-resize' },
    { key: 'w', positionClass: 'top-[calc(50%-5px)] -left-[5px] cursor-ew-resize' }
]

const hasVisibleCropBox = computed(() => {
    return !!cropRect.value && cropRect.value.w >= 2 && cropRect.value.h >= 2
})

const cropBoxStyle = computed(() => {
    if (!cropRect.value) return {}
    return {
        left: `${cropRect.value.x * viewScale.value}px`,
        top: `${cropRect.value.y * viewScale.value}px`,
        width: `${cropRect.value.w * viewScale.value}px`,
        height: `${cropRect.value.h * viewScale.value}px`
    }
})

const sizeBadgePositionClass = computed(() => {
    if (!cropRect.value) return '-top-6 left-0'
    return cropRect.value.y * viewScale.value < 28 ? 'top-1.5 left-1.5' : '-top-6 left-0'
})

const realOutputSize = computed(() => {
    if (!cropRect.value) return { width: 0, height: 0 }
    return getLitecropCropOutputSize(
        cropRect.value,
        imgWidth.value,
        imgHeight.value,
        naturalWidth.value,
        naturalHeight.value
    )
})

let cropDrag: {
    mode: 'create' | 'move' | 'resize'
    handle: LitecropCropHandle | null
    pointerId: number
    startCanvasX: number
    startCanvasY: number
    startPointerX: number
    startPointerY: number
    origRect: LitecropRect | null
} | null = null

const clientToCanvas = (clientX: number, clientY: number) => {
    const rect = overlayRef.value?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    const scale = Math.max(0.05, viewScale.value)
    return {
        x: (clientX - rect.left) / scale,
        y: (clientY - rect.top) / scale
    }
}

const onPointerMove = (event: PointerEvent) => {
    if (!cropDrag || event.pointerId !== cropDrag.pointerId) return
    const bounds = visibleBounds.value
    const scale = Math.max(0.05, viewScale.value)

    if (cropDrag.mode === 'create') {
        const cur = clientToCanvas(event.clientX, event.clientY)
        cropRect.value = calculateLitecropCropCreate(
            cropDrag.startCanvasX,
            cropDrag.startCanvasY,
            cur.x,
            cur.y,
            bounds,
            activeCropRatio.value
        )
        return
    }

    const dx = (event.clientX - cropDrag.startPointerX) / scale
    const dy = (event.clientY - cropDrag.startPointerY) / scale

    if (cropDrag.mode === 'move' && cropDrag.origRect) {
        const orig = cropDrag.origRect
        const maxLeft = Math.max(bounds.left, bounds.right - orig.w)
        const maxTop = Math.max(bounds.top, bounds.bottom - orig.h)
        cropRect.value = {
            ...orig,
            x: Math.round(clampLitecrop(orig.x + dx, bounds.left, maxLeft)),
            y: Math.round(clampLitecrop(orig.y + dy, bounds.top, maxTop))
        }
        return
    }

    if (cropDrag.mode === 'resize' && cropDrag.origRect && cropDrag.handle) {
        cropRect.value = calculateLitecropCropResize(
            cropDrag.origRect,
            cropDrag.handle,
            dx,
            dy,
            bounds,
            activeCropRatio.value
        )
    }
}

const cleanupListeners = () => {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
}

const onPointerUp = (event?: PointerEvent) => {
    if (!cropDrag) return
    if (event && event.pointerId !== cropDrag.pointerId) return

    cropDrag = null
    isInteracting.value = false
    cleanupListeners()

    if (cropRect.value && (cropRect.value.w < LITECROP_MIN_CROP_SIZE || cropRect.value.h < LITECROP_MIN_CROP_SIZE)) {
        cropRect.value = null
    }
}

const startCrop = (event: PointerEvent, mode: 'create' | 'move' | 'resize', handle: LitecropCropHandle | null = null) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    event.preventDefault()
    event.stopPropagation()

    const bounds = visibleBounds.value
    if (bounds.width < 2 || bounds.height < 2) {
        showToast(t('litecrop.toast.cropOutside'), 'error')
        return
    }

    if (mode === 'create') {
        const pos = clientToCanvas(event.clientX, event.clientY)
        const startX = clampLitecrop(pos.x, bounds.left, bounds.right)
        const startY = clampLitecrop(pos.y, bounds.top, bounds.bottom)

        cropDrag = {
            mode: 'create',
            handle: null,
            pointerId: event.pointerId,
            startCanvasX: startX,
            startCanvasY: startY,
            startPointerX: event.clientX,
            startPointerY: event.clientY,
            origRect: null
        }

        cropRect.value = { x: Math.round(startX), y: Math.round(startY), w: 0, h: 0 }
    } else if (cropRect.value) {
        cropDrag = {
            mode,
            handle,
            pointerId: event.pointerId,
            startCanvasX: 0,
            startCanvasY: 0,
            startPointerX: event.clientX,
            startPointerY: event.clientY,
            origRect: { ...cropRect.value }
        }
    } else {
        return
    }

    isInteracting.value = true
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
}

onBeforeUnmount(() => {
    cleanupListeners()
    if (cropDrag) {
        cropDrag = null
        isInteracting.value = false
    }
})
</script>

<template>
    <div ref="overlay" @pointerdown="startCrop($event, 'create')"
        class="absolute inset-0 overflow-hidden cursor-crosshair touch-none z-30">
        <div v-if="hasVisibleCropBox" :style="cropBoxStyle" @pointerdown="startCrop($event, 'move')"
            class="absolute box-border border border-litecrop-crop shadow-[0_0_0_9999px_rgb(0_0_0/0.58)] cursor-move">
            <div class="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3" aria-hidden="true">
                <div class="border-r border-b border-white/25" />
                <div class="border-r border-b border-white/25" />
                <div class="border-b border-white/25" />
                <div class="border-r border-b border-white/25" />
                <div class="border-r border-b border-white/25" />
                <div class="border-b border-white/25" />
                <div class="border-r border-white/25" />
                <div class="border-r border-white/25" />
                <div />
            </div>

            <div :class="[
                'absolute bg-litecrop-crop text-white text-[10px] font-mono px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap',
                sizeBadgePositionClass
            ]">
                {{ realOutputSize.width }} × {{ realOutputSize.height }} px
            </div>

            <div v-for="handle in handles" :key="handle.key" role="presentation"
                :aria-label="$t('litecrop.aria.cropHandle', { handle: handle.key.toUpperCase() })"
                @pointerdown="startCrop($event, 'resize', handle.key)"
                :class="[
                    'absolute w-2.5 h-2.5 bg-white border-[1.5px] border-litecrop-crop rounded-[2px] shadow-sm z-40',
                    handle.positionClass
                ]" />
        </div>
    </div>
</template>