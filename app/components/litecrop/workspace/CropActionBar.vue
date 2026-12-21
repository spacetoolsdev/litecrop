<script setup lang="ts">
const { hasValidCropSelection, cropOutputSize } = useLitecropState()
const { applyCrop, setCropMode } = useLitecropImage()
</script>

<template>
    <div
        class="absolute top-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100%-1.5rem)] flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-lg border border-litecrop-crop/50 bg-app-card/95 backdrop-blur px-3 py-1.5 shadow-lg text-xs">
        <span class="flex items-center gap-2 text-app-text whitespace-nowrap">
            <span v-if="hasValidCropSelection && cropOutputSize" class="font-mono">
                {{ $t('litecrop.crop.hintSelection', { width: cropOutputSize.width, height: cropOutputSize.height }) }}
            </span>
            <span v-else>
                {{ $t('litecrop.crop.hintEmpty') }}
            </span>
        </span>

        <div class="flex items-center gap-1.5 sm:border-l sm:border-app-border sm:pl-2.5">
            <LitecropUiButton variant="crop" size="xs" :disabled="!hasValidCropSelection" @click="applyCrop">
                <span>{{ $t('litecrop.crop.confirm') }}</span>
                <kbd class="hidden sm:inline-block font-mono text-[10px] opacity-90">Enter</kbd>
            </LitecropUiButton>

            <LitecropUiButton variant="outline" size="xs" @click="setCropMode(false)">
                <span>{{ $t('litecrop.crop.cancel') }}</span>
                <kbd class="hidden sm:inline-block font-mono text-[10px] opacity-80">Esc</kbd>
            </LitecropUiButton>
        </div>

    </div>
</template>