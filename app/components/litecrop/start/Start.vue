<script setup lang="ts">
import type { LitecropCustomPreset } from '../../../types/litecrop'

const currentYear = new Date().getFullYear()
const { openWithPreset, openWithOriginalSize, loadFile } = useLitecropImage()
const { customPresets, canAddMorePresets, deleteCustomPreset } = useLitecropPresets()

const fileInputRef = useTemplateRef<HTMLInputElement>('fileInput')
const { openFilePicker, onFileChange } = useLitecropFilePicker(fileInputRef)

const isDraggingOver = ref(false)
let dragDepth = 0

const isModalOpen = ref(false)
const editingPreset = ref<LitecropCustomPreset | null>(null)

const openCreateModal = () => {
    editingPreset.value = null
    isModalOpen.value = true
}

const openEditModal = (preset: LitecropCustomPreset) => {
    editingPreset.value = preset
    isModalOpen.value = true
}

const closeModal = () => {
    isModalOpen.value = false
    editingPreset.value = null
}

const onDragEnter = (event: DragEvent) => {
    event.preventDefault()
    if (!event.dataTransfer?.types.includes('Files')) return
    dragDepth++
    isDraggingOver.value = true
}

const onDragOver = (event: DragEvent) => {
    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
}

const onDragLeave = (event: DragEvent) => {
    event.preventDefault()
    dragDepth = Math.max(0, dragDepth - 1)
    if (dragDepth === 0) isDraggingOver.value = false
}

const onDrop = (event: DragEvent) => {
    event.preventDefault()
    dragDepth = 0
    isDraggingOver.value = false
    const file = event.dataTransfer?.files?.[0]
    if (file) loadFile(file, 'load')
}
</script>

<template>
    <section @dragenter="onDragEnter" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop"
        class="relative flex-1 min-h-0 w-full overflow-y-auto bg-code-editor">
        <div class="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-8 px-4 sm:px-6 py-8 sm:py-10">
            <div class="space-y-1.5 text-center sm:text-left">
                <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-app-text">
                    {{ $t('litecrop.start.title') }}
                </h1>
                <p class="text-xs sm:text-sm text-app-text-secondary">
                    {{ $t('litecrop.start.subtitle') }}
                </p>
            </div>

            <button type="button" @click="openFilePicker" :class="[
                'w-full rounded-xl border border-dashed px-5 py-6 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-4 text-center sm:text-left transition-colors duration-200 cursor-pointer',
                isDraggingOver
                    ? 'border-litecrop-brand bg-litecrop-brand/10'
                    : 'border-app-border bg-app-card/30 hover:bg-app-card/60 hover:border-litecrop-brand/70'
            ]">
                <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />

                <div class="flex flex-col sm:flex-row items-center gap-3.5">
                    <div :class="[
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200',
                        isDraggingOver
                            ? 'border-litecrop-brand bg-litecrop-brand/15 text-litecrop-brand'
                            : 'bg-app-card text-litecrop-brand'
                    ]">
                        <Icon name="tabler:photo-plus" class="text-xl" aria-hidden="true" />
                    </div>
                    <div class="space-y-0.5">
                        <span class="block text-sm font-medium text-app-text">
                            {{ isDraggingOver ? $t('litecrop.start.dropActive') : $t('litecrop.start.dropTitle') }}
                        </span>
                        <span class="block text-xs text-app-text-secondary">
                            {{ $t('litecrop.start.dropSubtitle') }}
                        </span>
                    </div>
                </div>

                <kbd
                    class="hidden sm:inline-block shrink-0 rounded-md border border-app-border bg-app-bg px-2 py-1 font-mono text-[11px] text-app-text-secondary">
                    Ctrl+V
                </kbd>
            </button>

            <div class="space-y-3">
                <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
                    {{ $t('litecrop.start.presetsTitle') }}
                </h2>

                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    <button type="button" @click="openWithOriginalSize"
                        class="group flex flex-col items-center gap-3 rounded-xl border border-dashed border-app-border bg-app-card/25 hover:bg-app-card hover:border-litecrop-brand/70 p-4 text-center transition-colors duration-200 cursor-pointer">
                        <div class="flex h-12 w-full items-center justify-center">
                            <div
                                class="flex h-11 w-11 items-center justify-center rounded-lg border border-app-border bg-app-bg text-litecrop-brand group-hover:border-litecrop-brand transition-colors duration-200">
                                <Icon name="tabler:maximize" class="text-xl" aria-hidden="true" />
                            </div>
                        </div>
                        <div class="min-w-0 w-full space-y-0.5">
                            <span class="block truncate text-xs font-medium text-app-text">
                                {{ $t('litecrop.start.originalTitle') }}
                            </span>
                            <span class="block text-[11px] text-app-text-secondary leading-snug">
                                {{ $t('litecrop.start.originalDesc') }}
                            </span>
                        </div>
                    </button>

                    <LitecropStartPresetCard v-for="preset in LITECROP_CANVAS_PRESETS" :key="preset.id"
                        :title="$t(`litecrop.start.presetNames.${preset.id}`)" :width="preset.width"
                        :height="preset.height" :ratio-label="preset.ratioLabel"
                        @select="openWithPreset(preset.width, preset.height)" />
                </div>
            </div>

            <div class="space-y-3">
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2">
                        <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
                            {{ $t('litecrop.start.customTitle') }}
                        </h2>
                        <span class="text-[11px] text-app-text-secondary/80">
                            {{ $t('litecrop.start.customCount', {
                                count: customPresets.length, max:
                                    LITECROP_MAX_CUSTOM_PRESETS
                            }) }}
                        </span>
                    </div>

                    <LitecropUiButton variant="outline" size="sm" :disabled="!canAddMorePresets"
                        @click="openCreateModal">
                        <Icon name="tabler:plus" class="text-sm text-litecrop-brand" aria-hidden="true" />
                        <span>{{ $t('litecrop.start.newCustom') }}</span>
                    </LitecropUiButton>
                </div>

                <div v-if="customPresets.length === 0"
                    class="rounded-xl border border-dashed border-app-border bg-app-card/20 px-5 py-8 text-center space-y-3">
                    <p class="mx-auto max-w-md text-xs text-app-text-secondary leading-relaxed">
                        {{ $t('litecrop.start.customEmpty') }}
                    </p>
                    <LitecropUiButton size="md" :disabled="!canAddMorePresets" @click="openCreateModal">
                        <Icon name="tabler:plus" class="text-base text-litecrop-brand" aria-hidden="true" />
                        <span>{{ $t('litecrop.start.newCustom') }}</span>
                    </LitecropUiButton>
                </div>

                <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    <LitecropStartPresetCard v-for="preset in customPresets" :key="preset.id" :title="preset.name"
                        :width="preset.width" :height="preset.height"
                        :ratio-label="getLitecropRatioLabel(preset.width, preset.height)" editable
                        @select="openWithPreset(preset.width, preset.height)" @edit="openEditModal(preset)"
                        @delete="deleteCustomPreset(preset.id)" />
                </div>
            </div>

            <div class="mt-auto pt-4 text-center text-[11px] text-app-text-secondary">
                <span>© {{ currentYear }} {{ $t('litecrop.name') }} - {{ $t('litecrop.footer') }}</span>
            </div>
        </div>

        <div v-if="isDraggingOver"
            class="fixed inset-4 z-40 rounded-xl border-2 border-dashed border-litecrop-brand bg-app-bg/85 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none">
            <Icon name="tabler:photo-down" class="text-3xl text-litecrop-brand" aria-hidden="true" />
            <span class="text-sm font-medium text-app-text">
                {{ $t('litecrop.start.dropActive') }}
            </span>
        </div>

        <LitecropUiCustomPresetModal :open="isModalOpen" :preset="editingPreset" @close="closeModal" />
    </section>
</template>