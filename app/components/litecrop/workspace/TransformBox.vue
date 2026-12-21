<script setup lang="ts">
import type { LitecropResizeHandle } from '../../../types/litecrop'

const {
    canvasWidth,
    canvasHeight,
    imgX,
    imgY,
    imgWidth,
    imgHeight,
    lockAspect,
    viewScale,
    guideV,
    guideH
} = useLitecropState()

const { scheduleSizeEstimate } = useLitecropImage()
const { startDrag } = useLitecropPointerDrag()

const handles: Array<{ key: LitecropResizeHandle; positionClass: string }> = [
    { key: 'nw', positionClass: '-top-[5px] -left-[5px] cursor-nwse-resize' },
    { key: 'ne', positionClass: '-top-[5px] -right-[5px] cursor-nesw-resize' },
    { key: 'sw', positionClass: '-bottom-[5px] -left-[5px] cursor-nesw-resize' },
    { key: 'se', positionClass: '-bottom-[5px] -right-[5px] cursor-nwse-resize' }
]

const boxStyle = computed(() =>
    rectToLitecropStyle(
        { x: imgX.value, y: imgY.value, w: imgWidth.value, h: imgHeight.value },
        viewScale.value
    )
)

const startInteraction = (event: PointerEvent, handle: LitecropResizeHandle | null) => {
    const orig = { x: imgX.value, y: imgY.value, w: imgWidth.value, h: imgHeight.value }

    startDrag(event, {
        onMove: ({ event: moveEvent, dx, dy }) => {
            if (!handle) {
                const snapped = calculateLitecropSnapCenter(
                    Math.round(orig.x + dx),
                    Math.round(orig.y + dy),
                    canvasWidth.value,
                    canvasHeight.value,
                    imgWidth.value,
                    imgHeight.value,
                    viewScale.value
                )
                imgX.value = snapped.x
                imgY.value = snapped.y
                guideV.value = snapped.guideV
                guideH.value = snapped.guideH
                return
            }

            const next = calculateLitecropTransformResize(
                orig,
                handle,
                dx,
                dy,
                lockAspect.value || moveEvent.shiftKey
            )
            imgX.value = next.x
            imgY.value = next.y
            imgWidth.value = next.w
            imgHeight.value = next.h
        },
        onEnd: (unmounted) => {
            guideV.value = false
            guideH.value = false
            if (!unmounted) scheduleSizeEstimate()
        }
    })
}
</script>

<template>
    <div :style="boxStyle" @pointerdown="startInteraction($event, null)"
        class="absolute box-border border border-litecrop-brand cursor-move touch-none z-20">
        <div v-for="handle in handles" :key="handle.key" role="presentation"
            :aria-label="$t('litecrop.aria.resizeHandle', { handle: handle.key.toUpperCase() })"
            @pointerdown="startInteraction($event, handle.key)"
            :class="[
                'absolute w-2.5 h-2.5 bg-white border-[1.5px] border-litecrop-brand rounded-[2px] shadow-sm z-30',
                handle.positionClass
            ]" />
    </div>
</template>