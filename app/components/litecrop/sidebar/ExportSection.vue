<script setup lang="ts">
const {
    hasImage,
    bgType,
    exportFormat,
    exportQuality,
    estimatedBytes,
    isEstimating,
    isExporting,
    copiedImage,
    activeExportFormatMeta
} = useLitecropState()

const {
    exportImage,
    copyImageToClipboard,
    scheduleSizeEstimate
} = useLitecropImage()

watch(exportFormat, () => {
    scheduleSizeEstimate(true)
})

watch(exportQuality, () => {
    scheduleSizeEstimate()
})
</script>

<template>
    <section class="p-4 space-y-3">
        <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
            {{ $t('litecrop.sidebar.exportTitle') }}
        </h2>

        <div class="space-y-1.5">
            <span class="block text-[11px] text-app-text-secondary">
                {{ $t('litecrop.sidebar.format') }}
            </span>
            <div class="grid grid-cols-3 gap-1 bg-code-editor p-1 rounded-md border border-app-border">
                <button v-for="item in LITECROP_EXPORT_FORMATS" :key="item.value" type="button"
                    @click="exportFormat = item.value"
                    :class="[
                        'h-7 rounded text-xs font-medium transition-colors cursor-pointer',
                        exportFormat === item.value
                            ? 'bg-litecrop-brand text-white'
                            : 'text-app-text-secondary hover:text-app-text hover:bg-app-card'
                    ]">
                    {{ item.label }}
                </button>
            </div>
        </div>

        <div v-if="activeExportFormatMeta.supportsQuality" class="space-y-1.5">
            <div class="flex items-center justify-between text-[11px]">
                <span class="text-app-text-secondary">{{ $t('litecrop.sidebar.quality') }}</span>
                <span class="font-mono text-app-text">{{ exportQuality }}%</span>
            </div>
            <input type="range" min="10" max="100" v-model.number="exportQuality"
                class="w-full accent-litecrop-brand h-1.5 rounded-lg cursor-pointer" />
        </div>

        <p v-if="!activeExportFormatMeta.supportsTransparency && bgType === 'transparent'"
            class="rounded-md border border-app-border bg-app-card/50 px-2.5 py-2 text-[11px] text-app-text-secondary leading-snug">
            {{ $t('litecrop.sidebar.jpegBgNotice') }}
        </p>

        <div v-if="hasImage && (estimatedBytes !== null || isEstimating)"
            class="flex items-center justify-between text-[11px] px-0.5">
            <span class="text-app-text-secondary">{{ $t('litecrop.sidebar.estimatedSize') }}</span>
            <span v-if="isEstimating" class="inline-flex items-center gap-1 font-mono text-app-text-secondary">
                <Icon name="tabler:loader-2" class="text-xs animate-spin" aria-hidden="true" />
            </span>
            <span v-else-if="estimatedBytes !== null" class="font-mono text-app-text">
                {{ formatLitecropBytes(estimatedBytes) }}
            </span>
        </div>

        <div class="flex flex-col gap-2 pt-1">
            <button type="button" :disabled="!hasImage" @click="copyImageToClipboard"
                class="w-full h-9 px-3 rounded-md border border-app-border bg-app-card/60 hover:bg-app-card text-xs font-medium text-app-text flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
                <Icon :name="copiedImage ? 'tabler:check' : 'tabler:copy'"
                    :class="['text-base', copiedImage ? 'text-litecrop-crop' : '']" aria-hidden="true" />
                <span>{{ copiedImage ? $t('litecrop.sidebar.copied') : $t('litecrop.sidebar.copyPng') }}</span>
            </button>

            <button type="button" :disabled="!hasImage || isExporting" @click="exportImage"
                class="w-full h-9 px-3 rounded-md bg-litecrop-brand hover:bg-litecrop-brand-hover text-xs font-medium text-white flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
                <Icon :name="isExporting ? 'tabler:loader-2' : 'tabler:download'"
                    :class="['text-base', isExporting ? 'animate-spin' : '']" aria-hidden="true" />
                <span>{{ $t('litecrop.sidebar.download', { format: activeExportFormatMeta.label }) }}</span>
            </button>
        </div>
    </section>
</template>