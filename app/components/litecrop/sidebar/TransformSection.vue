<script setup lang="ts">
const {
    hasImage,
    cropMode,
    cropRatioKey,
    isModified,
    canUndo,
    canRedo
} = useLitecropState()

const {
    setCropMode,
    setCropRatio,
    transformImage,
    undo,
    redo,
    restoreOriginal
} = useLitecropImage()
</script>

<template>
    <section class="p-4 border-b border-app-border space-y-3">
        <div class="flex items-center justify-between gap-2">
            <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
                {{ $t('litecrop.sidebar.transformTitle') }}
            </h2>

            <div class="flex items-center gap-1">
                <button type="button" :disabled="!canUndo" @click="undo"
                    :title="$t('litecrop.sidebar.undo')"
                    :aria-label="$t('litecrop.sidebar.undo')"
                    class="inline-flex h-6 w-6 items-center justify-center rounded border border-app-border bg-app-card/50 hover:bg-app-card text-app-text transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                    <Icon name="tabler:arrow-back-up" class="text-sm" aria-hidden="true" />
                </button>
                <button type="button" :disabled="!canRedo" @click="redo"
                    :title="$t('litecrop.sidebar.redo')"
                    :aria-label="$t('litecrop.sidebar.redo')"
                    class="inline-flex h-6 w-6 items-center justify-center rounded border border-app-border bg-app-card/50 hover:bg-app-card text-app-text transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                    <Icon name="tabler:arrow-forward-up" class="text-sm" aria-hidden="true" />
                </button>
            </div>
        </div>

        <button type="button" :disabled="!hasImage" @click="setCropMode(!cropMode)"
            :aria-label="$t('litecrop.aria.cropTool')"
            :aria-pressed="cropMode"
            :class="[
                'w-full h-8 px-3 rounded-md border text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none',
                cropMode
                    ? 'border-litecrop-crop bg-litecrop-crop/15 text-litecrop-crop'
                    : 'border-app-border bg-app-card/60 hover:bg-app-card text-app-text'
            ]">
            <Icon name="tabler:crop" class="text-base text-litecrop-crop" aria-hidden="true" />
            <span>{{ $t('litecrop.header.crop') }}</span>
            <kbd
                class="ml-auto rounded border border-app-border bg-app-bg px-1 py-0.5 text-[10px] font-mono leading-none text-app-text-secondary">
                C
            </kbd>
        </button>

        <div class="space-y-1.5">
            <span class="block text-[11px] text-app-text-secondary">
                {{ $t('litecrop.crop.ratioTitle') }}
            </span>
            <div class="flex flex-wrap gap-1">
                <button v-for="ratio in LITECROP_CROP_RATIOS" :key="ratio.key" type="button"
                    :disabled="!hasImage" @click="setCropRatio(ratio.key)"
                    :class="[
                        'px-2 h-6 rounded border text-[11px] font-mono transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none',
                        cropRatioKey === ratio.key
                            ? 'border-litecrop-crop bg-litecrop-crop/15 text-litecrop-crop font-medium'
                            : 'border-app-border bg-app-card/50 hover:bg-app-card text-app-text-secondary hover:text-app-text'
                    ]">
                    {{ ratio.labelKey ? $t(ratio.labelKey) : ratio.label }}
                </button>
            </div>
        </div>

        <div class="grid grid-cols-4 gap-1.5">
            <button type="button" :disabled="!hasImage" @click="transformImage('rotate-ccw')"
                :title="$t('litecrop.sidebar.rotateLeft')"
                :aria-label="$t('litecrop.sidebar.rotateLeft')"
                class="h-8 rounded-md border border-app-border bg-app-card/50 hover:bg-app-card text-app-text flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                <Icon name="tabler:rotate-2" class="text-base" aria-hidden="true" />
            </button>

            <button type="button" :disabled="!hasImage" @click="transformImage('rotate-cw')"
                :title="$t('litecrop.sidebar.rotateRight')"
                :aria-label="$t('litecrop.sidebar.rotateRight')"
                class="h-8 rounded-md border border-app-border bg-app-card/50 hover:bg-app-card text-app-text flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                <Icon name="tabler:rotate-clockwise-2" class="text-base" aria-hidden="true" />
            </button>

            <button type="button" :disabled="!hasImage" @click="transformImage('flip-h')"
                :title="$t('litecrop.sidebar.flipH')"
                :aria-label="$t('litecrop.sidebar.flipH')"
                class="h-8 rounded-md border border-app-border bg-app-card/50 hover:bg-app-card text-app-text flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                <Icon name="tabler:flip-horizontal" class="text-base" aria-hidden="true" />
            </button>

            <button type="button" :disabled="!hasImage" @click="transformImage('flip-v')"
                :title="$t('litecrop.sidebar.flipV')"
                :aria-label="$t('litecrop.sidebar.flipV')"
                class="h-8 rounded-md border border-app-border bg-app-card/50 hover:bg-app-card text-app-text flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                <Icon name="tabler:flip-vertical" class="text-base" aria-hidden="true" />
            </button>
        </div>

        <button v-if="isModified && hasImage" type="button" @click="restoreOriginal"
            class="w-full h-7 rounded-md border border-litecrop-crop/40 bg-litecrop-crop/10 hover:bg-litecrop-crop/20 text-[11px] font-medium text-litecrop-crop flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
            <Icon name="tabler:restore" class="text-sm" aria-hidden="true" />
            <span>{{ $t('litecrop.sidebar.restoreOriginal') }}</span>
        </button>
    </section>
</template>