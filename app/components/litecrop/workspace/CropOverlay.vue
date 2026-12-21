<script setup lang="ts">
import type { LitecropCropHandle } from '../../../types/litecrop'

const { t } = useI18n()
const { showToast } = useLitecropToast()

const {
    cropRect,
    activeCropRatio,
    visibleBounds,
    hasValidCropSelection,
    cropOutputSize,
    viewScale
} = useLitecropState()

const { startDrag } = useLitecropPointerDrag()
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

const cropBoxStyle = computed(() =>
    cropRect.value ? rectToLitecropStyle(cropRect.value, viewScale.value) : {}
)

const sizeBadgePositionClass = computed(() => {
    if (!cropRect.value) return '-top-6 left-0'
    return cropRect.value.y * viewScale.value < 28 ? 'top-1.5 left-1.5' : '-top-6 left-0'
})

const clientToCanvas = (clientX: number, clientY: number) => {
    const rect = overlayRef.value?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    const scale = Math.max(0.05, viewScale.value)
    return {
        x: (clientX - rect.left) / scale,
        y: (clientY - rect.top) / scale
    }
}

const startCrop = (event: PointerEvent, mode: 'create' | 'move' | 'resize', handle: LitecropCropHandle | null = null) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    if (mode !== 'create' && !cropRect.value) return

    const bounds = visibleBounds.value
    if (bounds.width < 2 || bounds.height < 2) {
        event.preventDefault()
        event.stopPropagation()
        showToast(t('litecrop.toast.cropOutside'), 'error')
        return
    }

    const pos = mode === 'create' ? clientToCanvas(event.clientX, event.clientY) : null
    const startX = pos ? clampLitecrop(pos.x, bounds.left, bounds.right) : 0
    const startY = pos ? clampLitecrop(pos.y, bounds.top, bounds.bottom) : 0
    const origRect = cropRect.value ? { ...cropRect.value } : null

    if (mode === 'create') {
        cropRect.value = { x: Math.round(startX), y: Math.round(startY), w: 0, h: 0 }
    }

    startDrag(event, {
        onMove: ({ event: moveEvent, dx, dy }) => {
            const currentBounds = visibleBounds.value

            if (mode === 'create') {
                const cur = clientToCanvas(moveEvent.clientX, moveEvent.clientY)
                cropRect.value = calculateLitecropCropCreate(
                    startX,
                    startY,
                    cur.x,
                    cur.y,
                    currentBounds,
                    activeCropRatio.value
                )
                return
            }

            if (!origRect) return

            if (mode === 'move') {
                const maxLeft = Math.max(currentBounds.left, currentBounds.right - origRect.w)
                const maxTop = Math.max(currentBounds.top, currentBounds.bottom - origRect.h)
                cropRect.value = {
                    ...origRect,
                    x: Math.round(clampLitecrop(origRect.x + dx, currentBounds.left, maxLeft)),
                    y: Math.round(clampLitecrop(origRect.y + dy, currentBounds.top, maxTop))
                }
                return
            }

            if (handle) {
                cropRect.value = calculateLitecropCropResize(
                    origRect,
                    handle,
                    dx,
                    dy,
                    currentBounds,
                    activeCropRatio.value
                )
            }
        },
        onEnd: (unmounted) => {
            if (!unmounted && cropRect.value && (cropRect.value.w < LITECROP_MIN_CROP_SIZE || cropRect.value.h < LITECROP_MIN_CROP_SIZE)) {
                cropRect.value = null
            }
        }
    })
}
</script>

<template>
    <div ref="overlay" @pointerdown="startCrop($event, 'create')"
        class="absolute inset-0 overflow-hidden cursor-crosshair touch-none z-30">
        <div v-if="hasValidCropSelection" :style="cropBoxStyle" @pointerdown="startCrop($event, 'move')"
            class="absolute box-border border border-litecrop-crop shadow-[0_0_0_9999px_rgb(0_0_0/0.58)] cursor-move">
            <div class="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3" aria-hidden="true">
                <div v-for="i in 9" :key="i"
                    :class="['border-white/25', i % 3 !== 0 ? 'border-r' : '', i <= 6 ? 'border-b' : '']" />
            </div>

            <div v-if="cropOutputSize" :class="[
                'absolute bg-litecrop-crop text-white text-[10px] font-mono px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap',
                sizeBadgePositionClass
            ]">
                {{ cropOutputSize.width }} × {{ cropOutputSize.height }} px
            </div>

            <div v-for="handle in handles" :key="handle.key" role="presentation"
                :aria-label="$t('litecrop.aria.cropHandle', { handle: handle.key.toUpperCase() })"
                @pointerdown="startCrop($event, 'resize', handle.key)" :class="[
                    'absolute w-2.5 h-2.5 bg-white border-[1.5px] border-litecrop-crop rounded-[2px] shadow-sm z-40',
                    handle.positionClass
                ]" />
        </div>
    </div>
</template>