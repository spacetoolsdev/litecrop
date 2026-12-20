<script setup lang="ts">
const {
    cropRect,
    imgWidth,
    imgHeight,
    naturalWidth,
    naturalHeight
} = useLitecropState()

const { applyCrop, setCropMode } = useLitecropImage()

const hasValidSelection = computed(() => {
    return !!cropRect.value && cropRect.value.w >= 2 && cropRect.value.h >= 2
})

const outputSize = computed(() => {
    if (!cropRect.value) return null
    return getLitecropCropOutputSize(
        cropRect.value,
        imgWidth.value,
        imgHeight.value,
        naturalWidth.value,
        naturalHeight.value
    )
})
</script>

<template>
    <div
        class="absolute top-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100%-1.5rem)] flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-lg border border-litecrop-crop/50 bg-app-card/95 backdrop-blur px-3 py-1.5 shadow-lg text-xs">
        <span class="flex items-center gap-2 text-app-text whitespace-nowrap">
            <span class="w-2 h-2 rounded-full bg-litecrop-crop animate-pulse shrink-0" aria-hidden="true" />
            <span v-if="hasValidSelection && outputSize" class="font-mono">
                {{ $t('litecrop.crop.hintSelection', { width: outputSize.width, height: outputSize.height }) }}
            </span>
            <span v-else>
                {{ $t('litecrop.crop.hintEmpty') }}
            </span>
        </span>

        <div class="flex items-center gap-1.5 sm:border-l sm:border-app-border sm:pl-2.5">
            <button type="button" :disabled="!hasValidSelection" @click="applyCrop"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-litecrop-crop hover:bg-litecrop-crop-hover text-white font-medium text-[11px] transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
                <span>{{ $t('litecrop.crop.confirm') }}</span>
                <kbd class="hidden sm:inline-block font-mono text-[10px] opacity-90">Enter</kbd>
            </button>

            <button type="button" @click="setCropMode(false)"
                class="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-app-border bg-app-bg hover:bg-app-card text-app-text-secondary hover:text-app-text text-[11px] transition-colors cursor-pointer">
                <span>{{ $t('litecrop.crop.cancel') }}</span>
                <kbd class="hidden sm:inline-block font-mono text-[10px] opacity-80">Esc</kbd>
            </button>
        </div>
    </div>
</template>