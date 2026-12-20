<script setup lang="ts">
const {
    hasImage,
    imgWidth,
    imgHeight,
    imgX,
    imgY,
    naturalWidth,
    naturalHeight,
    lockAspect,
    currentScalePercent
} = useLitecropState()

const {
    fitImage,
    setImageWidth,
    setImageHeight,
    setImageScalePercent,
    resetImageScaleToNative,
    scheduleSizeEstimate
} = useLitecropImage()

const clampedScaleSlider = computed(() => {
    return Math.min(LITECROP_MAX_SCALE_PERCENT, Math.max(LITECROP_MIN_SCALE_PERCENT, currentScalePercent.value))
})

const onWidthInput = (event: Event) => {
    const raw = Number((event.target as HTMLInputElement).value)
    if (!Number.isFinite(raw) || raw < LITECROP_MIN_IMAGE_SIZE) return
    setImageWidth(raw)
}

const onHeightInput = (event: Event) => {
    const raw = Number((event.target as HTMLInputElement).value)
    if (!Number.isFinite(raw) || raw < LITECROP_MIN_IMAGE_SIZE) return
    setImageHeight(raw)
}

const onScaleInput = (event: Event) => {
    const raw = Number((event.target as HTMLInputElement).value)
    if (!Number.isFinite(raw)) return
    setImageScalePercent(raw)
}

const onXInput = (event: Event) => {
    const raw = Number((event.target as HTMLInputElement).value)
    if (!Number.isFinite(raw)) return
    imgX.value = Math.round(raw)
    scheduleSizeEstimate()
}

const onYInput = (event: Event) => {
    const raw = Number((event.target as HTMLInputElement).value)
    if (!Number.isFinite(raw)) return
    imgY.value = Math.round(raw)
    scheduleSizeEstimate()
}
</script>

<template>
    <section class="p-4 border-b border-app-border space-y-3">
        <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
            {{ $t('litecrop.sidebar.imageTitle') }}
        </h2>

        <div class="grid grid-cols-3 gap-1.5">
            <button type="button" :disabled="!hasImage" @click="fitImage('contain')"
                class="h-7 rounded border border-app-border bg-app-card/50 hover:bg-app-card text-[11px] font-medium text-app-text transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                {{ $t('litecrop.sidebar.fitContain') }}
            </button>
            <button type="button" :disabled="!hasImage" @click="fitImage('cover')"
                class="h-7 rounded border border-app-border bg-app-card/50 hover:bg-app-card text-[11px] font-medium text-app-text transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                {{ $t('litecrop.sidebar.fitCover') }}
            </button>
            <button type="button" :disabled="!hasImage" @click="resetImageScaleToNative"
                class="h-7 rounded border border-app-border bg-app-card/50 hover:bg-app-card text-[11px] font-medium text-litecrop-brand transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                {{ $t('litecrop.sidebar.sizeOneToOne') }}
            </button>
        </div>

        <div class="flex items-end gap-1.5">
            <div class="flex-1 min-w-0">
                <label class="block text-[11px] text-app-text-secondary mb-1">
                    {{ $t('litecrop.sidebar.width') }}
                </label>
                <input type="number" :disabled="!hasImage" :min="LITECROP_MIN_IMAGE_SIZE" :value="Math.round(imgWidth)"
                    @input="onWidthInput"
                    class="litecrop-number-input w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md px-2.5 py-1.5 text-xs font-mono text-app-text outline-none transition-colors disabled:opacity-40" />
            </div>

            <button type="button" :disabled="!hasImage" @click="lockAspect = !lockAspect"
                :title="$t('litecrop.aria.toggleLockAspect')"
                :aria-label="$t('litecrop.aria.toggleLockAspect')"
                :aria-pressed="lockAspect"
                :class="[
                    'inline-flex h-[30px] w-8 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none',
                    lockAspect
                        ? 'border-litecrop-brand bg-litecrop-brand/15 text-litecrop-brand'
                        : 'border-app-border bg-app-card/50 text-app-text-secondary hover:text-app-text'
                ]">
                <Icon :name="lockAspect ? 'tabler:link' : 'tabler:link-off'" class="text-sm" aria-hidden="true" />
            </button>

            <div class="flex-1 min-w-0">
                <label class="block text-[11px] text-app-text-secondary mb-1">
                    {{ $t('litecrop.sidebar.height') }}
                </label>
                <input type="number" :disabled="!hasImage" :min="LITECROP_MIN_IMAGE_SIZE" :value="Math.round(imgHeight)"
                    @input="onHeightInput"
                    class="litecrop-number-input w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md px-2.5 py-1.5 text-xs font-mono text-app-text outline-none transition-colors disabled:opacity-40" />
            </div>
        </div>

        <div class="space-y-1.5">
            <div class="flex items-center justify-between text-[11px]">
                <span class="text-app-text-secondary">{{ $t('litecrop.sidebar.scale') }}</span>
                <span class="font-mono text-app-text">{{ currentScalePercent }}%</span>
            </div>
            <input type="range" :disabled="!hasImage"
                :min="LITECROP_MIN_SCALE_PERCENT" :max="LITECROP_MAX_SCALE_PERCENT"
                :value="clampedScaleSlider" @input="onScaleInput"
                class="w-full accent-litecrop-brand h-1.5 rounded-lg cursor-pointer disabled:opacity-40" />
        </div>

        <div class="grid grid-cols-2 gap-2.5 pt-1">
            <div>
                <label class="block text-[11px] text-app-text-secondary mb-1">
                    {{ $t('litecrop.sidebar.posX') }}
                </label>
                <input type="number" :disabled="!hasImage" :value="Math.round(imgX)" @input="onXInput"
                    class="litecrop-number-input w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md px-2.5 py-1.5 text-xs font-mono text-app-text outline-none transition-colors disabled:opacity-40" />
            </div>
            <div>
                <label class="block text-[11px] text-app-text-secondary mb-1">
                    {{ $t('litecrop.sidebar.posY') }}
                </label>
                <input type="number" :disabled="!hasImage" :value="Math.round(imgY)" @input="onYInput"
                    class="litecrop-number-input w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md px-2.5 py-1.5 text-xs font-mono text-app-text outline-none transition-colors disabled:opacity-40" />
            </div>
        </div>

        <div v-if="hasImage"
            class="flex items-center justify-between rounded-md border border-app-border bg-code-editor px-2.5 py-2 text-[11px]">
            <span class="text-app-text-secondary">{{ $t('litecrop.sidebar.nativeRes') }}</span>
            <span class="font-mono text-app-text">{{ naturalWidth }} × {{ naturalHeight }} px</span>
        </div>
    </section>
</template>