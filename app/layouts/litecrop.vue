<script setup lang="ts">
useHead({
    titleTemplate: null,
    link: [
        { key: 'favicon-ico', rel: 'icon', type: 'image/x-icon', href: '/litecrop/favicon.ico' },
        { key: 'favicon-svg', rel: 'icon', type: 'image/svg+xml', href: '/litecrop/favicon.svg' },
        { key: 'apple-touch-icon', rel: 'apple-touch-icon', href: '/litecrop/apple-touch-icon.png' }
    ]
})
</script>

<template>
    <div
        class="h-dvh w-screen overflow-hidden flex flex-col bg-app-bg text-app-text antialiased selection:bg-litecrop-brand/20 selection:text-litecrop-brand">
        <LitecropHeader />
        <div class="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
            <slot />
        </div>
    </div>
</template>