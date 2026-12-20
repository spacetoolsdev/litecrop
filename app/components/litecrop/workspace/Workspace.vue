<script setup lang="ts">

const {
    hasImage,
    cropMode,
    zoomMultiplier,
    viewZoomPercent
} = useLitecropState()

const {
    observeWorkspace,
    zoomIn,
    zoomOut,
    resetZoom
} = useLitecropViewport()

const { loadFile, clearImage } = useLitecropImage()

const workspaceRef = useTemplateRef<HTMLElement>('workspace')
const isDraggingOver = ref(false)
let dragDepth = 0

observeWorkspace(workspaceRef)

const onDragEnter = (event: DragEvent) => {
    event.preventDefault()
    if (!event.dataTransfer?.types.includes('Files')) return
    dragDepth++
    isDraggingOver.value = true
}

const onDragOver = (event: DragEvent) => {
    event.preventDefault()
    if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'copy'
    }
}

const onDragLeave = (event: DragEvent) => {
    event.preventDefault()
    dragDepth = Math.max(0, dragDepth - 1)
    if (dragDepth === 0) {
        isDraggingOver.value = false
    }
}

const onDrop = (event: DragEvent) => {
    event.preventDefault()
    dragDepth = 0
    isDraggingOver.value = false

    const file = event.dataTransfer?.files?.[0]
    if (file) {
        loadFile(file, 'load')
    }
}
</script>

<template>
    <section ref="workspace" @dragenter="onDragEnter" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop"
        class="flex-1 min-w-0 min-h-0 relative bg-code-editor overflow-hidden flex flex-col">
        <LitecropWorkspaceCropActionBar v-if="cropMode && hasImage" />

        <LitecropWorkspaceEmptyDropzone v-if="!hasImage" :is-dragging="isDraggingOver" />

        <div v-else class="w-full h-full overflow-auto flex p-6 md:p-10">
            <LitecropWorkspaceStage />
        </div>

        <div v-if="hasImage && isDraggingOver"
            class="absolute inset-4 z-50 rounded-xl border-2 border-dashed border-litecrop-brand bg-app-bg/85 backdrop-blur-sm flex flex-col items-center justify-center gap-2 pointer-events-none">
            <Icon name="tabler:photo-down" class="text-3xl text-litecrop-brand" aria-hidden="true" />
            <span class="text-sm font-medium text-app-text">
                {{ $t('litecrop.workspace.dropzoneActive') }}
            </span>
        </div>

        <div v-if="hasImage"
            class="absolute bottom-3 left-3 z-30 flex items-center gap-1 rounded-lg border border-app-border bg-app-card/95 backdrop-blur p-1 shadow-lg">
            <button type="button" @click="zoomOut"
                :disabled="zoomMultiplier <= LITECROP_MIN_ZOOM_MULTIPLIER"
                :aria-label="$t('litecrop.aria.zoomOut')"
                :title="$t('litecrop.aria.zoomOut')"
                class="inline-flex h-7 w-7 items-center justify-center rounded text-app-text-secondary hover:text-app-text hover:bg-app-bg transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                <Icon name="tabler:minus" class="text-sm" aria-hidden="true" />
            </button>

            <button type="button" @click="resetZoom"
                :aria-label="$t('litecrop.aria.zoomFit')"
                :title="$t('litecrop.aria.zoomFit')"
                class="h-7 min-w-12 px-1.5 rounded font-mono text-[11px] text-app-text hover:bg-app-bg transition-colors cursor-pointer">
                {{ $t('litecrop.workspace.zoomLabel', { percent: viewZoomPercent }) }}
            </button>

            <button type="button" @click="zoomIn"
                :disabled="zoomMultiplier >= LITECROP_MAX_ZOOM_MULTIPLIER"
                :aria-label="$t('litecrop.aria.zoomIn')"
                :title="$t('litecrop.aria.zoomIn')"
                class="inline-flex h-7 w-7 items-center justify-center rounded text-app-text-secondary hover:text-app-text hover:bg-app-bg transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none">
                <Icon name="tabler:plus" class="text-sm" aria-hidden="true" />
            </button>

            <div class="h-4 w-px bg-app-border mx-0.5" aria-hidden="true" />

            <button type="button" @click="resetZoom"
                :aria-label="$t('litecrop.aria.zoomFit')"
                class="h-7 px-2 rounded text-[11px] font-medium text-app-text-secondary hover:text-app-text hover:bg-app-bg transition-colors cursor-pointer">
                {{ $t('litecrop.workspace.fitZoom') }}
            </button>

            <div class="h-4 w-px bg-app-border mx-0.5" aria-hidden="true" />

            <button type="button" @click="clearImage"
                :aria-label="$t('litecrop.aria.clearImage')"
                :title="$t('litecrop.workspace.clearImage')"
                class="inline-flex h-7 w-7 items-center justify-center rounded text-app-text-secondary hover:text-red-500 hover:bg-app-bg transition-colors cursor-pointer">
                <Icon name="tabler:x" class="text-sm" aria-hidden="true" />
            </button>
        </div>
    </section>
</template>