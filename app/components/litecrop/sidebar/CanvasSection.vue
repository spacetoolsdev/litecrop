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

const draftWidth = ref(canvasWidth.value)
const draftHeight = ref(canvasHeight.value)

watch([canvasWidth, canvasHeight], ([nextW, nextH]) => {
    draftWidth.value = nextW
    draftHeight.value = nextH
})

const commitDimensions = () => {
    applyCanvasDimensions(Number(draftWidth.value), Number(draftHeight.value))
    draftWidth.value = canvasWidth.value
    draftHeight.value = canvasHeight.value
}

const onToggleMatchOriginal = (event: Event) => {
    const target = event.target as HTMLInputElement
    setMatchImageSize(target.checked)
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
    const target = event.target as HTMLInputElement
    selectSolidBg(target.value)
}
</script>

<template>
    <section class="p-4 border-b border-app-border space-y-3">
        <div class="flex items-center justify-between">
            <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
                {{ $t('litecrop.sidebar.canvasTitle') }}
            </h2>
            <button type="button" @click="swapCanvasDimensions"
                :title="$t('litecrop.aria.swapDimensions')"
                :aria-label="$t('litecrop.aria.swapDimensions')"
                class="inline-flex h-7 w-7 items-center justify-center rounded text-app-text-secondary hover:text-app-text hover:bg-app-card transition-colors cursor-pointer">
                <Icon name="tabler:arrows-exchange" class="text-base" aria-hidden="true" />
            </button>
        </div>

        <label
            class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-app-card/50 border border-app-border hover:border-litecrop-brand/60 cursor-pointer transition-colors">
            <span class="text-xs text-app-text leading-snug">
                {{ $t('litecrop.sidebar.matchOriginal') }}
            </span>
            <input type="checkbox" :checked="matchImageSize" @change="onToggleMatchOriginal"
                class="accent-litecrop-brand w-3.5 h-3.5 rounded cursor-pointer shrink-0" />
        </label>

        <div class="grid grid-cols-2 gap-2.5">
            <div>
                <label class="block text-[11px] text-app-text-secondary mb-1">
                    {{ $t('litecrop.sidebar.width') }}
                </label>
                <div class="relative flex items-center">
                    <span class="absolute left-2.5 text-[11px] font-mono text-app-text-secondary pointer-events-none">
                        {{ $t('litecrop.sidebar.widthPrefix') }}
                    </span>
                    <input type="number" v-model.number="draftWidth"
                        :min="LITECROP_MIN_CANVAS_SIZE" :max="LITECROP_MAX_CANVAS_SIZE"
                        @change="commitDimensions" @keydown.enter.prevent="commitDimensions"
                        class="litecrop-number-input w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md pl-7 pr-2 py-1.5 text-xs font-mono text-app-text outline-none transition-colors" />
                </div>
            </div>

            <div>
                <label class="block text-[11px] text-app-text-secondary mb-1">
                    {{ $t('litecrop.sidebar.height') }}
                </label>
                <div class="relative flex items-center">
                    <span class="absolute left-2.5 text-[11px] font-mono text-app-text-secondary pointer-events-none">
                        {{ $t('litecrop.sidebar.heightPrefix') }}
                    </span>
                    <input type="number" v-model.number="draftHeight"
                        :min="LITECROP_MIN_CANVAS_SIZE" :max="LITECROP_MAX_CANVAS_SIZE"
                        @change="commitDimensions" @keydown.enter.prevent="commitDimensions"
                        class="litecrop-number-input w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md pl-7 pr-2 py-1.5 text-xs font-mono text-app-text outline-none transition-colors" />
                </div>
            </div>
        </div>

        <div class="space-y-1.5">
            <span class="block text-[11px] text-app-text-secondary">
                {{ $t('litecrop.sidebar.presetsTitle') }}
            </span>
            <div class="grid grid-cols-5 gap-1">
                <button v-for="preset in LITECROP_CANVAS_PRESETS" :key="preset.id" type="button"
                    @click="applyCanvasPreset(preset.width, preset.height)"
                    :title="$t(preset.labelKey)"
                    :aria-label="$t(preset.labelKey)"
                    :class="[
                        'h-7 rounded border text-[11px] font-mono transition-colors cursor-pointer',
                        canvasWidth === preset.width && canvasHeight === preset.height
                            ? 'border-litecrop-brand bg-litecrop-brand/15 text-litecrop-brand font-medium'
                            : 'border-app-border bg-app-card/50 hover:bg-app-card text-app-text-secondary hover:text-app-text'
                    ]">
                    {{ preset.ratioLabel }}
                </button>
            </div>
        </div>

        <div class="flex items-center justify-between pt-1">
            <span class="text-[11px] text-app-text-secondary">
                {{ $t('litecrop.sidebar.background') }}
            </span>

            <div class="flex items-center gap-1.5">
                <button type="button" @click="selectTransparentBg"
                    :title="$t('litecrop.aria.bgTransparent')"
                    :aria-label="$t('litecrop.aria.bgTransparent')"
                    :class="[
                        'w-6 h-6 rounded border litecrop-checkerboard transition-colors cursor-pointer',
                        bgType === 'transparent' ? 'border-litecrop-brand ring-1 ring-litecrop-brand' : 'border-app-border'
                    ]" />

                <button type="button" @click="selectSolidBg('#ffffff')"
                    :title="$t('litecrop.aria.bgWhite')"
                    :aria-label="$t('litecrop.aria.bgWhite')"
                    :class="[
                        'w-6 h-6 rounded border bg-white transition-colors cursor-pointer',
                        bgType === 'color' && bgColor.toLowerCase() === '#ffffff'
                            ? 'border-litecrop-brand ring-1 ring-litecrop-brand'
                            : 'border-app-border'
                    ]" />

                <button type="button" @click="selectSolidBg('#000000')"
                    :title="$t('litecrop.aria.bgBlack')"
                    :aria-label="$t('litecrop.aria.bgBlack')"
                    :class="[
                        'w-6 h-6 rounded border bg-black transition-colors cursor-pointer',
                        bgType === 'color' && bgColor.toLowerCase() === '#000000'
                            ? 'border-litecrop-brand ring-1 ring-litecrop-brand'
                            : 'border-app-border'
                    ]" />

                <label :title="$t('litecrop.aria.bgCustom')"
                    :aria-label="$t('litecrop.aria.bgCustom')"
                    :class="[
                        'relative w-6 h-6 rounded border overflow-hidden cursor-pointer flex items-center justify-center transition-colors',
                        bgType === 'color' && bgColor.toLowerCase() !== '#ffffff' && bgColor.toLowerCase() !== '#000000'
                            ? 'border-litecrop-brand ring-1 ring-litecrop-brand'
                            : 'border-app-border bg-app-card'
                    ]">
                    <input type="color" :value="bgColor" @input="onColorInput"
                        class="opacity-0 absolute inset-0 w-full h-full cursor-pointer" />
                    <span v-if="bgType === 'color' && bgColor.toLowerCase() !== '#ffffff' && bgColor.toLowerCase() !== '#000000'"
                        class="w-full h-full block" :style="{ backgroundColor: bgColor }" />
                    <Icon v-else name="tabler:color-picker" class="text-xs text-app-text-secondary" aria-hidden="true" />
                </label>
            </div>
        </div>
    </section>
</template>