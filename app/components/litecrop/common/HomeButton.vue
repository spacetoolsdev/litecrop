<script setup lang="ts">
const localePath = useLocalePath()
</script>

<template>
    <NuxtLink :to="localePath('/')"
        class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-app-border bg-app-bg hover:bg-app-card text-app-text transition-colors duration-200 cursor-pointer select-none shrink-0"
        :aria-label="$t('litecrop.aria.backHome')">
        <Icon name="my-icon:spacetools-icon" class="text-xl shrink-0" aria-hidden="true" />
    </NuxtLink>
</template>