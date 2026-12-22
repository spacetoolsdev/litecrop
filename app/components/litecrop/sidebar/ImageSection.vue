<script setup lang="ts">
const { t } = useI18n()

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

const fitActions = computed(() => [
    { key: 'contain', label: t('litecrop.sidebar.fitContain'), accent: false, onClick: () => fitImage('contain') },
    { key: 'cover', label: t('litecrop.sidebar.fitCover'), accent: false, onClick: () => fitImage('cover') },
    { key: 'native', label: t('litecrop.sidebar.sizeOneToOne'), accent: true, onClick: resetImageScaleToNative }
])

const setPosition = (axis: 'x' | 'y', value: number) => {
    if (axis === 'x') imgX.value = Math.round(value)
    else imgY.value = Math.round(value)
    scheduleSizeEstimate()
}

const positionFields = computed(() => [
    { key: 'x' as const, label: t('litecrop.sidebar.posX'), value: Math.round(imgX.value) },
    { key: 'y' as const, label: t('litecrop.sidebar.posY'), value: Math.round(imgY.value) }
])

const onScaleInput = (event: Event) => {
    const raw = Number((event.target as HTMLInputElement).value)
    if (!Number.isFinite(raw)) return
    setImageScalePercent(raw)
}
</script>

<template>
    <LitecropUiSidebarSection :title="$t('litecrop.sidebar.imageTitle')" borderless>
        <div class="grid grid-cols-3 gap-1.5">
            <LitecropUiButton v-for="action in fitActions" :key="action.key" size="sm" block :disabled="!hasImage"
                @click="action.onClick">
                <span :class="action.accent ? 'text-litecrop-brand' : ''">
                    {{ action.label }}
                </span>
            </LitecropUiButton>
        </div>

        <div class="flex items-end gap-1.5">
            <LitecropUiNumberInput class="flex-1" :label="$t('litecrop.sidebar.width')"
                :model-value="Math.round(imgWidth)" :min="LITECROP_MIN_IMAGE_SIZE" :disabled="!hasImage"
                @update:model-value="setImageWidth" />

            <LitecropUiButton size="md" square :active="lockAspect" :disabled="!hasImage"
                :title="$t('litecrop.aria.toggleLockAspect')" :aria-label="$t('litecrop.aria.toggleLockAspect')"
                :aria-pressed="lockAspect" @click="lockAspect = !lockAspect">
                <Icon :name="lockAspect ? 'tabler:link' : 'tabler:link-off'" class="text-lg" aria-hidden="true" />
            </LitecropUiButton>

            <LitecropUiNumberInput class="flex-1" :label="$t('litecrop.sidebar.height')"
                :model-value="Math.round(imgHeight)" :min="LITECROP_MIN_IMAGE_SIZE" :disabled="!hasImage"
                @update:model-value="setImageHeight" />
        </div>

        <div class="space-y-1.5">
            <div class="flex items-center justify-between text-[11px]">
                <span class="text-app-text-secondary">{{ $t('litecrop.sidebar.scale') }}</span>
                <span class="font-mono text-app-text">{{ currentScalePercent }}%</span>
            </div>
            <input type="range" :disabled="!hasImage" :min="LITECROP_MIN_SCALE_PERCENT"
                :max="LITECROP_MAX_SCALE_PERCENT" :value="clampedScaleSlider" @input="onScaleInput"
                class="w-full accent-litecrop-brand h-1.5 rounded-lg cursor-pointer disabled:opacity-40" />
        </div>

        <div class="grid grid-cols-2 gap-2.5 pt-1">
            <LitecropUiNumberInput v-for="field in positionFields" :key="field.key" :label="field.label"
                :model-value="field.value" :disabled="!hasImage" @update:model-value="setPosition(field.key, $event)" />
        </div>

        <div v-if="hasImage"
            class="flex items-center justify-between rounded-md border border-app-border bg-code-editor px-2.5 py-2 text-[11px]">
            <span class="text-app-text-secondary">{{ $t('litecrop.sidebar.nativeRes') }}</span>
            <span class="font-mono text-app-text">{{ naturalWidth }} × {{ naturalHeight }} px</span>
        </div>
    </LitecropUiSidebarSection>
</template>