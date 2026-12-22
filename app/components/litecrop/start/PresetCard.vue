<script setup lang="ts">
const props = withDefaults(defineProps<{
    title: string
    width: number
    height: number
    ratioLabel: string
    editable?: boolean
}>(), {
    editable: false
})

const emit = defineEmits<{
    select: []
    edit: []
    delete: []
}>()

const previewStyle = computed(() => getLitecropPreviewBoxStyle(props.width, props.height, 64, 42))
</script>

<template>
    <div class="relative group">
        <button type="button" @click="emit('select')"
            class="w-full h-full flex flex-col items-center gap-3 rounded-xl border border-app-border bg-app-card/40 hover:bg-app-card hover:border-litecrop-brand/70 p-4 text-center transition-colors duration-200 cursor-pointer">
            <div class="flex h-12 w-full items-center justify-center">
                <div :style="previewStyle"
                    class="flex items-center justify-center rounded border border-app-border group-hover:border-litecrop-brand bg-app-bg group-hover:bg-litecrop-brand/10 px-1 transition-colors duration-200">
                    <span
                        class="text-[10px] text-app-text-secondary group-hover:text-litecrop-brand leading-none">
                        {{ ratioLabel }}
                    </span>
                </div>
            </div>

            <div class="min-w-0 w-full space-y-0.5">
                <span class="block truncate text-xs font-medium text-app-text">
                    {{ title }}
                </span>
                <span class="block text-[11px] text-app-text-secondary">
                    {{ $t('litecrop.header.dimensionsLabel', { width, height }) }}
                </span>
            </div>
        </button>

        <div v-if="editable"
            class="absolute top-2 right-2 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-150">
            <LitecropUiButton variant="outline" size="xs" square
                :title="$t('litecrop.aria.editPreset', { name: title })"
                :aria-label="$t('litecrop.aria.editPreset', { name: title })" @click.stop="emit('edit')">
                <Icon name="tabler:pencil" class="text-xs" aria-hidden="true" />
            </LitecropUiButton>
            <LitecropUiButton variant="outline" size="xs" square class="hover:text-red-500"
                :title="$t('litecrop.aria.deletePreset', { name: title })"
                :aria-label="$t('litecrop.aria.deletePreset', { name: title })" @click.stop="emit('delete')">
                <Icon name="tabler:trash" class="text-xs" aria-hidden="true" />
            </LitecropUiButton>
        </div>
    </div>
</template>