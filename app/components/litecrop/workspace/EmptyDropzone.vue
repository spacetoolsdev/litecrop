<script setup lang="ts">
defineProps<{
    isDragging: boolean
}>()

const { loadFile } = useLitecropImage()
const fileInputRef = useTemplateRef<HTMLInputElement>('fileInput')

const openPicker = () => {
    fileInputRef.value?.click()
}

const onFileChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) {
        loadFile(file, 'load')
    }
    target.value = ''
}
</script>

<template>
    <div class="h-full w-full p-4 sm:p-8 flex items-center justify-center">
        <button type="button" @click="openPicker" :class="[
            'w-full h-full border border-dashed rounded-xl flex flex-col items-center justify-center gap-3 px-6 text-center cursor-pointer transition-colors duration-200',
            isDragging
                ? 'border-litecrop-brand bg-litecrop-brand/10'
                : 'border-app-border bg-app-card/30 hover:bg-app-card/60 hover:border-litecrop-brand/70'
        ]">
            <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />

            <div :class="[
                'w-12 h-12 rounded-full border flex items-center justify-center transition-colors duration-200',
                isDragging
                    ? 'border-litecrop-brand bg-litecrop-brand/15 text-litecrop-brand'
                    : 'border-app-border bg-app-card text-app-text-secondary'
            ]">
                <Icon name="tabler:photo-plus" class="text-2xl" aria-hidden="true" />
            </div>

            <div class="space-y-1.5 max-w-md">
                <p class="text-sm font-medium text-app-text">
                    {{ isDragging ? $t('litecrop.workspace.dropzoneActive') : $t('litecrop.workspace.dropzoneTitle') }}
                </p>

                <p v-if="!isDragging"
                    class="text-xs text-app-text-secondary flex items-center justify-center gap-1.5 flex-wrap">
                    <span>{{ $t('litecrop.workspace.dropzoneHint') }}</span>
                    <kbd
                        class="px-1.5 py-0.5 rounded bg-app-card border border-app-border font-mono text-[11px] text-app-text leading-none">
                        Ctrl+V
                    </kbd>
                </p>

                <p v-if="!isDragging" class="text-xs text-app-text-secondary/80">
                    {{ $t('litecrop.workspace.dropzoneDesc') }}
                </p>
            </div>
        </button>
    </div>
</template>