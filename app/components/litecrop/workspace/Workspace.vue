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
            <LitecropUiButton variant="ghost" size="sm" square
                :disabled="zoomMultiplier <= LITECROP_MIN_ZOOM_MULTIPLIER" :aria-label="$t('litecrop.aria.zoomOut')"
                :title="$t('litecrop.aria.zoomOut')" @click="zoomOut">
                <Icon name="tabler:minus" class="text-sm" aria-hidden="true" />
            </LitecropUiButton>

            <LitecropUiButton variant="ghost" size="sm" class="min-w-12 font-mono"
                :aria-label="$t('litecrop.aria.zoomFit')" :title="$t('litecrop.aria.zoomFit')" @click="resetZoom">
                <span class="text-app-text">
                    {{ $t('litecrop.workspace.zoomLabel', { percent: viewZoomPercent }) }}
                </span>
            </LitecropUiButton>

            <LitecropUiButton variant="ghost" size="sm" square
                :disabled="zoomMultiplier >= LITECROP_MAX_ZOOM_MULTIPLIER" :aria-label="$t('litecrop.aria.zoomIn')"
                :title="$t('litecrop.aria.zoomIn')" @click="zoomIn">
                <Icon name="tabler:plus" class="text-sm" aria-hidden="true" />
            </LitecropUiButton>

            <div class="h-4 w-px bg-app-border mx-0.5" aria-hidden="true" />

            <LitecropUiButton variant="ghost" size="sm" :aria-label="$t('litecrop.aria.zoomFit')" @click="resetZoom">
                {{ $t('litecrop.workspace.fitZoom') }}
            </LitecropUiButton>

            <div class="h-4 w-px bg-app-border mx-0.5" aria-hidden="true" />

            <LitecropUiButton variant="ghost" size="sm" square class="hover:text-red-500"
                :aria-label="$t('litecrop.aria.clearImage')" :title="$t('litecrop.workspace.clearImage')"
                @click="clearImage">
                <Icon name="tabler:x" class="text-sm" aria-hidden="true" />
            </LitecropUiButton>
        </div>

    </section>
</template>