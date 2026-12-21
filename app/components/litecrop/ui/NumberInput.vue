<script setup lang="ts">
const props = defineProps<{
    label: string
    modelValue: number
    prefix?: string
    min?: number
    max?: number
    disabled?: boolean
}>()

const emit = defineEmits<{
    'update:modelValue': [value: number]
    commit: [value: number]
}>()

const inputId = useId()

const parseValue = (event: Event): number | null => {
    const raw = (event.target as HTMLInputElement).value.trim()
    if (!raw) return null
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : null
}

const onInput = (event: Event) => {
    const parsed = parseValue(event)
    if (parsed === null) return
    if (props.min !== undefined && parsed < props.min) return
    emit('update:modelValue', parsed)
}

const onCommit = async (event: Event) => {
    const target = event.target as HTMLInputElement
    const parsed = parseValue(event)
    if (parsed === null) {
        target.value = String(props.modelValue)
        return
    }
    emit('commit', parsed)
    await nextTick()
    target.value = String(props.modelValue)
}
</script>

<template>
    <div class="min-w-0">
        <label :for="inputId" class="block text-[11px] text-app-text-secondary mb-1">
            {{ label }}
        </label>
        <div class="relative flex items-center">
            <span v-if="prefix"
                class="absolute left-2.5 text-[11px] font-mono text-app-text-secondary pointer-events-none">
                {{ prefix }}
            </span>
            <input :id="inputId" type="number" :disabled="disabled" :min="min" :max="max" :value="modelValue"
                @input="onInput" @change="onCommit" @keydown.enter.prevent="onCommit" :class="[
                    'litecrop-number-input w-full bg-code-editor border border-app-border focus:border-litecrop-brand rounded-md py-1.5 text-xs font-mono text-app-text outline-none transition-colors disabled:opacity-40',
                    prefix ? 'pl-7 pr-2' : 'px-2.5'
                ]" />
        </div>
    </div>
</template>