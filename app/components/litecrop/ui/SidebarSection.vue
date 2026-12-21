<script setup lang="ts">
withDefaults(defineProps<{
    title: string
    borderless?: boolean
}>(), {
    borderless: false
})
</script>

<template>
    <section :class="['p-4 space-y-3', borderless ? '' : 'border-b border-app-border']">
        <div class="flex items-center justify-between gap-2">
            <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
                {{ title }}
            </h2>
            <slot name="actions" />
        </div>
        <slot />
    </section>
</template>