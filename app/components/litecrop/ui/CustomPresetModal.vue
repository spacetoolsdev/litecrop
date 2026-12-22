<script setup lang="ts">
import type { LitecropCustomPreset } from '../../../types/litecrop'

const props = withDefaults(defineProps<{
    open: boolean
    preset?: LitecropCustomPreset | null
    initialWidth?: number
    initialHeight?: number
}>(), {
    preset: null,
    initialWidth: 1080,
    initialHeight: 1080
})

const emit = defineEmits<{
    close: []
}>()

const { saveCustomPreset } = useLitecropPresets()
const nameInputId = useId()
const nameInputRef = useTemplateRef<HTMLInputElement>('nameInput')

const name = ref('')
const width = ref(props.initialWidth)
const height = ref(props.initialHeight)

const isEditing = computed(() => !!props.preset)

const canSubmit = computed(() => {
    return (
        name.value.trim().length > 0 &&
        width.value >= LITECROP_MIN_CANVAS_SIZE &&
        height.value >= LITECROP_MIN_CANVAS_SIZE
    )
})

const previewStyle = computed(() => getLitecropPreviewBoxStyle(width.value, height.value, 64, 48))
const ratioLabel = computed(() => getLitecropRatioLabel(width.value, height.value))

const syncForm = () => {
    name.value = props.preset?.name ?? ''
    width.value = props.preset?.width ?? props.initialWidth
    height.value = props.preset?.height ?? props.initialHeight
}

const swapDimensions = () => {
    const prev = width.value
    width.value = height.value
    height.value = prev
}

const handleSubmit = () => {
    const saved = saveCustomPreset(name.value, width.value, height.value, props.preset?.id ?? null)
    if (saved) emit('close')
}

const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
        event.preventDefault()
        emit('close')
    }
}

watch(() => props.open, async (isOpen) => {
    if (!import.meta.client) return
    if (isOpen) {
        syncForm()
        window.addEventListener('keydown', onKeydown)
        await nextTick()
        nameInputRef.value?.focus()
    } else {
        window.removeEventListener('keydown', onKeydown)
    }
})

onBeforeUnmount(() => {
    if (import.meta.client) window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
    <ClientOnly>
        <Teleport to="body">
            <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition duration-100 ease-in"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="open" @click.self="emit('close')"
                    class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <form role="dialog" aria-modal="true"
                        :aria-label="isEditing ? $t('litecrop.start.modalEditTitle') : $t('litecrop.start.modalCreateTitle')"
                        @submit.prevent="handleSubmit"
                        class="w-full max-w-md rounded-xl border border-app-border bg-app-bg shadow-2xl overflow-hidden">
                        <div class="flex items-center justify-between gap-3 border-b border-app-border px-5 py-3.5">
                            <h2 class="text-sm font-semibold text-app-text">
                                {{ isEditing ? $t('litecrop.start.modalEditTitle') :
                                    $t('litecrop.start.modalCreateTitle') }}
                            </h2>
                            <LitecropUiButton variant="ghost" size="sm" square
                                :aria-label="$t('litecrop.aria.closeModal')" @click="emit('close')">
                                <Icon name="tabler:x" class="text-base" aria-hidden="true" />
                            </LitecropUiButton>
                        </div>

                        <div class="p-5 space-y-4">
                            <div>
                                <label :for="nameInputId" class="block text-[11px] text-app-text-secondary mb-1">
                                    {{ $t('litecrop.start.presetNameLabel') }}
                                </label>
                                <input :id="nameInputId" ref="nameInput" v-model="name" type="text" maxlength="40"
                                    :placeholder="$t('litecrop.start.presetNamePlaceholder')"
                                    class="w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md px-3 py-2 text-xs text-app-text placeholder:text-app-text-secondary/60 outline-none transition-colors" />
                            </div>

                            <div class="flex items-end gap-2">
                                <LitecropUiNumberInput class="flex-1" :label="$t('litecrop.sidebar.width')"
                                    :prefix="$t('litecrop.sidebar.widthPrefix')" :model-value="width"
                                    :min="LITECROP_MIN_CANVAS_SIZE" :max="LITECROP_MAX_CANVAS_SIZE"
                                    @update:model-value="width = $event"
                                    @commit="width = clampLitecrop($event, LITECROP_MIN_CANVAS_SIZE, LITECROP_MAX_CANVAS_SIZE)" />

                                <LitecropUiButton variant="outline" size="md" square
                                    :title="$t('litecrop.aria.swapDimensions')"
                                    :aria-label="$t('litecrop.aria.swapDimensions')" @click="swapDimensions">
                                    <Icon name="tabler:arrows-exchange" class="text-base" aria-hidden="true" />
                                </LitecropUiButton>

                                <LitecropUiNumberInput class="flex-1" :label="$t('litecrop.sidebar.height')"
                                    :prefix="$t('litecrop.sidebar.heightPrefix')" :model-value="height"
                                    :min="LITECROP_MIN_CANVAS_SIZE" :max="LITECROP_MAX_CANVAS_SIZE"
                                    @update:model-value="height = $event"
                                    @commit="height = clampLitecrop($event, LITECROP_MIN_CANVAS_SIZE, LITECROP_MAX_CANVAS_SIZE)" />
                            </div>

                            <div
                                class="flex items-center justify-between gap-4 rounded-lg border border-app-border bg-code-editor px-4 py-3">
                                <div class="space-y-0.5">
                                    <span class="block text-[11px] text-app-text-secondary">
                                        {{ $t('litecrop.start.preview') }}
                                    </span>
                                    <span class="block text-xs text-app-text">
                                        {{ $t('litecrop.header.dimensionsLabel', { width, height }) }}
                                    </span>
                                </div>
                                <div class="flex h-14 w-20 items-center justify-center">
                                    <div :style="previewStyle"
                                        class="flex items-center justify-center rounded border border-litecrop-brand/70 bg-litecrop-brand/10 px-1">
                                        <span class="text-[9px] text-litecrop-brand leading-none">
                                            {{ ratioLabel }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div
                            class="flex items-center justify-end gap-2 border-t border-app-border bg-app-card/40 px-5 py-3">
                            <LitecropUiButton variant="outline" size="md" @click="emit('close')">
                                {{ $t('litecrop.start.cancel') }}
                            </LitecropUiButton>
                            <button type="submit" :disabled="!canSubmit"
                                class="inline-flex h-8 items-center justify-center rounded-md bg-litecrop-brand hover:bg-litecrop-brand-hover px-3.5 text-xs font-medium text-white transition-colors duration-200 cursor-pointer select-none disabled:opacity-40 disabled:pointer-events-none">
                                {{ isEditing ? $t('litecrop.start.updatePreset') : $t('litecrop.start.savePreset') }}
                            </button>
                        </div>
                    </form>
                </div>
            </Transition>
        </Teleport>
    </ClientOnly>
</template>