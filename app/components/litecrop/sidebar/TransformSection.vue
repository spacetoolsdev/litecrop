<script setup lang="ts">
import type { LitecropTransformMode } from '../../../types/litecrop'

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

const transformActions: Array<{ mode: LitecropTransformMode; icon: string; labelKey: string }> = [
    { mode: 'rotate-ccw', icon: 'tabler:rotate-2', labelKey: 'litecrop.sidebar.rotateLeft' },
    { mode: 'rotate-cw', icon: 'tabler:rotate-clockwise-2', labelKey: 'litecrop.sidebar.rotateRight' },
    { mode: 'flip-h', icon: 'tabler:flip-horizontal', labelKey: 'litecrop.sidebar.flipH' },
    { mode: 'flip-v', icon: 'tabler:flip-vertical', labelKey: 'litecrop.sidebar.flipV' }
]
</script>

<template>
    <LitecropUiSidebarSection :title="$t('litecrop.sidebar.transformTitle')">
        <template #actions>
            <div class="flex items-center gap-1">
                <LitecropUiButton size="xs" square :disabled="!canUndo" :title="$t('litecrop.sidebar.undo')"
                    :aria-label="$t('litecrop.sidebar.undo')" @click="undo">
                    <Icon name="tabler:arrow-back-up" class="text-sm" aria-hidden="true" />
                </LitecropUiButton>
                <LitecropUiButton size="xs" square :disabled="!canRedo" :title="$t('litecrop.sidebar.redo')"
                    :aria-label="$t('litecrop.sidebar.redo')" @click="redo">
                    <Icon name="tabler:arrow-forward-up" class="text-sm" aria-hidden="true" />
                </LitecropUiButton>
            </div>
        </template>

        <LitecropUiButton size="md" block tone="crop" :active="cropMode" :disabled="!hasImage"
            :aria-label="$t('litecrop.aria.cropTool')" :aria-pressed="cropMode" @click="setCropMode(!cropMode)">
            <Icon name="tabler:crop" class="text-base text-litecrop-crop" aria-hidden="true" />
            <span>{{ $t('litecrop.header.crop') }}</span>
            <kbd
                class="ml-auto rounded border border-app-border bg-app-bg px-1 py-0.5 text-[10px] font-mono leading-none text-app-text-secondary">
                C
            </kbd>
        </LitecropUiButton>

        <div v-if="cropMode" class="space-y-1.5">
            <span class="block text-[11px] text-app-text-secondary">
                {{ $t('litecrop.crop.ratioTitle') }}
            </span>
            <div class="flex flex-wrap gap-1">
                <LitecropUiButton v-for="ratio in LITECROP_CROP_RATIOS" :key="ratio.key" size="xs" tone="crop"
                    class="font-mono" :disabled="!hasImage" :active="cropRatioKey === ratio.key"
                    @click="setCropRatio(ratio.key)">
                    {{ ratio.labelKey ? $t(ratio.labelKey) : ratio.key }}
                </LitecropUiButton>
            </div>
        </div>

        <div class="grid grid-cols-4 gap-1.5">
            <LitecropUiButton v-for="action in transformActions" :key="action.mode" size="md" block
                :disabled="!hasImage" :title="$t(action.labelKey)" :aria-label="$t(action.labelKey)"
                @click="transformImage(action.mode)">
                <Icon :name="action.icon" class="text-base" aria-hidden="true" />
            </LitecropUiButton>
        </div>

        <LitecropUiButton v-if="isModified && hasImage" variant="crop-soft" size="sm" block @click="restoreOriginal">
            <Icon name="tabler:restore" class="text-sm" aria-hidden="true" />
            <span>{{ $t('litecrop.sidebar.restoreOriginal') }}</span>
        </LitecropUiButton>
    </LitecropUiSidebarSection>
</template>