<script setup lang="ts">
const {
    canvasWidth,
    canvasHeight,
    matchImageSize,
    bgType,
    bgColor
} = useLitecropState()

const {
    applyCanvasDimensions,
    setMatchImageSize,
    applyCanvasPreset,
    swapCanvasDimensions,
    scheduleSizeEstimate
} = useLitecropImage()

const { customPresets, canAddMorePresets } = useLitecropPresets()
const isSaveModalOpen = ref(false)

const onToggleMatchOriginal = (event: Event) => {
    setMatchImageSize((event.target as HTMLInputElement).checked)
}

const selectTransparentBg = () => {
    bgType.value = 'transparent'
    scheduleSizeEstimate()
}

const selectSolidBg = (color: string) => {
    bgType.value = 'color'
    bgColor.value = color
    scheduleSizeEstimate()
}

const onColorInput = (event: Event) => {
    selectSolidBg((event.target as HTMLInputElement).value)
}

const normalizedBg = computed(() => bgColor.value.toLowerCase())

const isCustomBg = computed(() => {
    return bgType.value === 'color' && normalizedBg.value !== '#ffffff' && normalizedBg.value !== '#000000'
})

const dimensionFields = computed(() => [
    {
        key: 'width',
        labelKey: 'litecrop.sidebar.width',
        prefixKey: 'litecrop.sidebar.widthPrefix',
        value: canvasWidth.value,
        onCommit: (value: number) => applyCanvasDimensions(value, canvasHeight.value)
    },
    {
        key: 'height',
        labelKey: 'litecrop.sidebar.height',
        prefixKey: 'litecrop.sidebar.heightPrefix',
        value: canvasHeight.value,
        onCommit: (value: number) => applyCanvasDimensions(canvasWidth.value, value)
    }
])

const bgSwatches = computed(() => [
    {
        key: 'transparent',
        ariaKey: 'litecrop.aria.bgTransparent',
        active: bgType.value === 'transparent',
        swatchClass: 'litecrop-checkerboard',
        onClick: selectTransparentBg
    },
    {
        key: 'white',
        ariaKey: 'litecrop.aria.bgWhite',
        active: bgType.value === 'color' && normalizedBg.value === '#ffffff',
        swatchClass: 'bg-white',
        onClick: () => selectSolidBg('#ffffff')
    },
    {
        key: 'black',
        ariaKey: 'litecrop.aria.bgBlack',
        active: bgType.value === 'color' && normalizedBg.value === '#000000',
        swatchClass: 'bg-black',
        onClick: () => selectSolidBg('#000000')
    }
])
</script>

<template>
    <LitecropUiSidebarSection :title="$t('litecrop.sidebar.canvasTitle')" borderless>
        <template #actions>
            <LitecropUiButton variant="ghost" size="sm" square :title="$t('litecrop.aria.swapDimensions')"
                :aria-label="$t('litecrop.aria.swapDimensions')" @click="swapCanvasDimensions">
                <Icon name="tabler:arrows-exchange" class="text-base" aria-hidden="true" />
            </LitecropUiButton>
        </template>

        <label
            class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-app-card/50 border border-app-border hover:border-litecrop-brand/60 cursor-pointer transition-colors">
            <span class="text-xs text-app-text leading-snug">
                {{ $t('litecrop.sidebar.matchOriginal') }}
            </span>
            <input type="checkbox" :checked="matchImageSize" @change="onToggleMatchOriginal"
                class="accent-litecrop-brand w-3.5 h-3.5 rounded cursor-pointer shrink-0" />
        </label>

        <div class="grid grid-cols-2 gap-2.5">
            <LitecropUiNumberInput v-for="field in dimensionFields" :key="field.key" :label="$t(field.labelKey)"
                :prefix="$t(field.prefixKey)" :model-value="field.value" :min="LITECROP_MIN_CANVAS_SIZE"
                :max="LITECROP_MAX_CANVAS_SIZE" @commit="field.onCommit" />
        </div>

        <div class="space-y-1.5">
            <span class="block text-[11px] text-app-text-secondary">
                {{ $t('litecrop.sidebar.presetsTitle') }}
            </span>
            <div class="grid grid-cols-3 gap-1.5">
                <LitecropUiButton v-for="preset in LITECROP_CANVAS_PRESETS" :key="preset.id" size="sm" block
                    :active="canvasWidth === preset.width && canvasHeight === preset.height"
                    :title="$t(preset.labelKey)" :aria-label="$t(preset.labelKey)"
                    @click="applyCanvasPreset(preset.width, preset.height)">
                    {{ preset.ratioLabel }}
                </LitecropUiButton>
            </div>
        </div>

        <div class="space-y-2 border-t border-app-border pt-3">
            <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
                    {{ $t('litecrop.sidebar.customPresetsTitle') }}
                </span>
                <LitecropUiButton variant="outline" size="xs" :disabled="!canAddMorePresets"
                    @click="isSaveModalOpen = true">
                    <Icon name="tabler:plus" class="text-xs text-litecrop-brand" aria-hidden="true" />
                    <span>{{ $t('litecrop.sidebar.saveCurrentSize') }}</span>
                </LitecropUiButton>
            </div>

            <div v-if="customPresets.length > 0" class="flex flex-col gap-1.5">
                <LitecropUiButton v-for="preset in customPresets" :key="preset.id" size="sm" block
                    :active="canvasWidth === preset.width && canvasHeight === preset.height"
                    @click="applyCanvasPreset(preset.width, preset.height)">
                    <span class="flex w-full items-center justify-between gap-2 min-w-0">
                        <span class="truncate">{{ preset.name }}</span>
                        <span class="font-mono text-[10px] opacity-80 shrink-0">
                            {{ $t('litecrop.header.dimensionsLabel', { width: preset.width, height: preset.height }) }}
                        </span>
                    </span>
                </LitecropUiButton>
            </div>
        </div>

        <div class="flex items-center justify-between border-t border-app-border pt-3">
            <span class="text-[11px] text-app-text-secondary">
                {{ $t('litecrop.sidebar.background') }}
            </span>

            <div class="flex items-center gap-1.5">
                <button v-for="swatch in bgSwatches" :key="swatch.key" type="button" :title="$t(swatch.ariaKey)"
                    :aria-label="$t(swatch.ariaKey)" @click="swatch.onClick" :class="[
                        'w-6 h-6 rounded border transition-colors cursor-pointer',
                        swatch.swatchClass,
                        swatch.active ? 'border-litecrop-brand ring-1 ring-litecrop-brand' : 'border-app-border'
                    ]" />

                <label :title="$t('litecrop.aria.bgCustom')" :aria-label="$t('litecrop.aria.bgCustom')" :class="[
                    'relative w-6 h-6 rounded border overflow-hidden cursor-pointer flex items-center justify-center transition-colors',
                    isCustomBg ? 'border-litecrop-brand ring-1 ring-litecrop-brand' : 'border-app-border bg-app-card'
                ]">
                    <input type="color" :value="bgColor" @input="onColorInput"
                        class="opacity-0 absolute inset-0 w-full h-full cursor-pointer" />
                    <span v-if="isCustomBg" class="w-full h-full block" :style="{ backgroundColor: bgColor }" />
                    <Icon v-else name="tabler:color-picker" class="text-xs text-app-text-secondary"
                        aria-hidden="true" />
                </label>
            </div>
        </div>

        <LitecropUiCustomPresetModal :open="isSaveModalOpen" :initial-width="canvasWidth" :initial-height="canvasHeight"
            @close="isSaveModalOpen = false" />
    </LitecropUiSidebarSection>
</template>