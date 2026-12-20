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
    guideH,
    isInteracting
} = useLitecropState()

const { scheduleSizeEstimate } = useLitecropImage()

const handles: Array<{ key: LitecropResizeHandle; positionClass: string }> = [
    { key: 'nw', positionClass: '-top-[5px] -left-[5px] cursor-nwse-resize' },
    { key: 'ne', positionClass: '-top-[5px] -right-[5px] cursor-nesw-resize' },
    { key: 'sw', positionClass: '-bottom-[5px] -left-[5px] cursor-nesw-resize' },
    { key: 'se', positionClass: '-bottom-[5px] -right-[5px] cursor-nwse-resize' }
]

const boxStyle = computed(() => ({
    left: `${imgX.value * viewScale.value}px`,
    top: `${imgY.value * viewScale.value}px`,
    width: `${imgWidth.value * viewScale.value}px`,
    height: `${imgHeight.value * viewScale.value}px`
}))

let dragState: {
    mode: 'drag' | 'resize'
    handle: LitecropResizeHandle | null
    pointerId: number
    startX: number
    startY: number
    origX: number
    origY: number
    origW: number
    origH: number
} | null = null

const onPointerMove = (event: PointerEvent) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return

    const dx = (event.clientX - dragState.startX) / Math.max(0.05, viewScale.value)
    const dy = (event.clientY - dragState.startY) / Math.max(0.05, viewScale.value)

    if (dragState.mode === 'drag') {
        const snapped = calculateLitecropSnapCenter(
            Math.round(dragState.origX + dx),
            Math.round(dragState.origY + dy),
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

    if (dragState.handle) {
        const next = calculateLitecropTransformResize(
            {
                x: dragState.origX,
                y: dragState.origY,
                w: dragState.origW,
                h: dragState.origH
            },
            dragState.handle,
            dx,
            dy,
            lockAspect.value || event.shiftKey
        )
        imgX.value = next.x
        imgY.value = next.y
        imgWidth.value = next.w
        imgHeight.value = next.h
    }
}

const cleanupListeners = () => {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
}

const onPointerUp = (event?: PointerEvent) => {
    if (!dragState) return
    if (event && event.pointerId !== dragState.pointerId) return

    dragState = null
    isInteracting.value = false
    guideV.value = false
    guideH.value = false
    cleanupListeners()
    scheduleSizeEstimate()
}

const startInteraction = (event: PointerEvent, handle: LitecropResizeHandle | null) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    event.preventDefault()
    event.stopPropagation()

    dragState = {
        mode: handle ? 'resize' : 'drag',
        handle,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        origX: imgX.value,
        origY: imgY.value,
        origW: imgWidth.value,
        origH: imgHeight.value
    }

    isInteracting.value = true
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
}

onBeforeUnmount(() => {
    cleanupListeners()
    if (dragState) {
        dragState = null
        isInteracting.value = false
        guideV.value = false
        guideH.value = false
    }
})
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