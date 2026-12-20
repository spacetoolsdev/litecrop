<script setup lang="ts">

const {
    canvasWidth,
    canvasHeight,
    bgType,
    bgColor,
    imgX,
    imgY,
    imgWidth,
    imgHeight,
    cropMode,
    guideV,
    guideH,
    viewScale
} = useLitecropState()

const { activeAsset } = useLitecropImage()

const canvasRef = useTemplateRef<HTMLCanvasElement>('displayCanvas')
let rafId: number | null = null

const stageStyle = computed(() => ({
    width: `${Math.max(1, Math.round(canvasWidth.value * viewScale.value))}px`,
    height: `${Math.max(1, Math.round(canvasHeight.value * viewScale.value))}px`
}))

const drawFrame = () => {
    rafId = null
    const canvas = canvasRef.value
    if (!canvas) return

    if (canvas.width !== canvasWidth.value) {
        canvas.width = canvasWidth.value
    }
    if (canvas.height !== canvasHeight.value) {
        canvas.height = canvasHeight.value
    }

    renderLitecropCanvas(canvas, {
        canvasWidth: canvasWidth.value,
        canvasHeight: canvasHeight.value,
        bgType: bgType.value,
        bgColor: bgColor.value,
        image: activeAsset.value?.element ?? null,
        imgX: imgX.value,
        imgY: imgY.value,
        imgWidth: imgWidth.value,
        imgHeight: imgHeight.value
    })
}

const scheduleDraw = () => {
    if (!import.meta.client || rafId !== null) return
    rafId = window.requestAnimationFrame(drawFrame)
}

watch(
    [activeAsset, canvasWidth, canvasHeight, bgType, bgColor, imgX, imgY, imgWidth, imgHeight],
    scheduleDraw
)

onMounted(() => {
    drawFrame()
})

onBeforeUnmount(() => {
    if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
    }
})
</script>

<template>
    <div :style="stageStyle"
        class="relative m-auto shrink-0 litecrop-checkerboard ring-1 ring-app-border shadow-2xl">
        <canvas ref="displayCanvas" class="block w-full h-full pointer-events-none" />

        <div v-if="guideV" class="absolute top-0 bottom-0 left-1/2 w-px bg-fuchsia-500 pointer-events-none z-20"
            aria-hidden="true" />
        <div v-if="guideH" class="absolute left-0 right-0 top-1/2 h-px bg-fuchsia-500 pointer-events-none z-20"
            aria-hidden="true" />

        <LitecropWorkspaceTransformBox v-if="!cropMode" />
        <LitecropWorkspaceCropOverlay v-if="cropMode" />
    </div>
</template>