<script setup lang="ts">
defineProps<{
    isDragging: boolean
}>()

const { canvasWidth, canvasHeight, matchImageSize } = useLitecropState()
const fileInputRef = useTemplateRef<HTMLInputElement>('fileInput')
const { openFilePicker, onFileChange } = useLitecropFilePicker(fileInputRef)

const frameAreaRef = useTemplateRef<HTMLElement>('frameArea')
const areaSize = ref({ width: 0, height: 0 })
let resizeObserver: ResizeObserver | null = null

const updateAreaSize = () => {
    const el = frameAreaRef.value
    if (!el) return
    areaSize.value = { width: el.clientWidth, height: el.clientHeight }
}

const dropzoneBox = computed(() => {
    const { width: availW, height: availH } = areaSize.value
    if (matchImageSize.value || availW <= 0 || availH <= 0) {
        return { width: 0, height: 0, proportional: false }
    }

    const safeW = Math.max(1, canvasWidth.value)
    const safeH = Math.max(1, canvasHeight.value)
    const scale = Math.min(availW / safeW, availH / safeH)

    return {
        width: Math.max(1, Math.round(safeW * scale)),
        height: Math.max(1, Math.round(safeH * scale)),
        proportional: true
    }
})

const dropzoneStyle = computed(() => {
    if (!dropzoneBox.value.proportional) return undefined
    return {
        width: `${dropzoneBox.value.width}px`,
        height: `${dropzoneBox.value.height}px`
    }
})

const isCompact = computed(() => {
    return dropzoneBox.value.proportional && (dropzoneBox.value.width < 280 || dropzoneBox.value.height < 220)
})

const isTiny = computed(() => {
    return dropzoneBox.value.proportional && (dropzoneBox.value.width < 150 || dropzoneBox.value.height < 130)
})

onMounted(() => {
    updateAreaSize()
    if (typeof ResizeObserver === 'undefined' || !frameAreaRef.value) return
    resizeObserver = new ResizeObserver(updateAreaSize)
    resizeObserver.observe(frameAreaRef.value)
})

onBeforeUnmount(() => {
    resizeObserver?.disconnect()
    resizeObserver = null
})
</script>

<template>
    <div class="h-full w-full p-4 sm:p-8 overflow-hidden">
        <div ref="frameArea" class="relative h-full w-full flex items-center justify-center">
            <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />

            <button type="button" @click="openFilePicker" :style="dropzoneStyle"
                :aria-label="isTiny ? $t('litecrop.workspace.dropzoneTitle') : undefined" :class="[
                    'overflow-hidden border border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-200',
                    dropzoneBox.proportional ? 'shrink-0' : 'w-full h-full',
                    isCompact ? 'p-3 gap-2' : 'px-6 py-4 gap-3',
                    isDragging
                        ? 'border-litecrop-brand bg-litecrop-brand/10'
                        : 'border-app-border bg-app-card/30 hover:bg-app-card/60 hover:border-litecrop-brand/70'
                ]">
                <template v-if="!isTiny">
                    <div :class="[
                        'rounded-full flex items-center justify-center shrink-0 transition-colors duration-200',
                        isCompact ? 'w-9 h-9' : 'w-12 h-12',
                        isDragging
                            ? 'border-litecrop-brand text-litecrop-brand'
                            : 'bg-app-card text-app-text-secondary'
                    ]">
                        <Icon name="tabler:photo-plus" :class="isCompact ? 'text-lg' : 'text-2xl'" aria-hidden="true" />
                    </div>

                    <span v-if="!isDragging"
                        class="inline-flex items-center gap-1.5 rounded-full bg-app-card px-2.5 py-1 text-[11px] text-app-text-secondary">
                        <Icon :name="matchImageSize ? 'tabler:maximize' : 'tabler:aspect-ratio'"
                            class="text-xl text-litecrop-brand" aria-hidden="true" />
                        <span>
                            {{ matchImageSize ? $t('litecrop.start.originalTitle') :
                                $t('litecrop.header.dimensionsLabel', { width: canvasWidth, height: canvasHeight }) }}
                        </span>
                    </span>

                    <div class="space-y-1.5 max-w-md">
                        <p :class="['font-medium text-app-text leading-snug', isCompact ? 'text-xs' : 'text-sm']">
                            {{ isDragging ? $t('litecrop.workspace.dropzoneActive') :
                                $t('litecrop.workspace.dropzoneTitle') }}
                        </p>

                        <template v-if="!isDragging && !isCompact">
                            <p
                                class="text-xs text-app-text-secondary flex items-center justify-center gap-1.5 flex-wrap">
                                <span>{{ $t('litecrop.workspace.dropzoneHint') }}</span>
                                <kbd
                                    class="px-1.5 py-0.5 rounded bg-app-card border border-app-border font-mono text-[11px] text-app-text leading-none">
                                    Ctrl+V
                                </kbd>
                            </p>

                            <p class="text-xs text-app-text-secondary/80">
                                {{ $t('litecrop.workspace.dropzoneDesc') }}
                            </p>
                        </template>
                    </div>
                </template>
            </button>

            <button v-if="isTiny" type="button" @click="openFilePicker"
                class="absolute max-w-[calc(100%-1rem)] rounded-lg border border-app-border bg-app-bg/95 backdrop-blur-xs px-3 py-2 shadow-lg flex flex-col items-center gap-1 text-center cursor-pointer">
                <span class="inline-flex items-center gap-1.5 text-[11px] font-mono text-app-text-secondary">
                    <Icon name="tabler:aspect-ratio" class="text-xs text-litecrop-brand" aria-hidden="true" />
                    <span>{{ $t('litecrop.header.dimensionsLabel', { width: canvasWidth, height: canvasHeight })
                        }}</span>
                </span>
                <span class="text-xs font-medium text-app-text leading-snug">
                    {{ isDragging ? $t('litecrop.workspace.dropzoneActive') : $t('litecrop.workspace.dropzoneTitle') }}
                </span>
            </button>
        </div>
    </div>
</template>