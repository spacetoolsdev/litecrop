<script setup lang="ts">
const { colorMode, setTheme } = useThemeToggle()

const toggleLightDark = () => {
    const nextTheme = colorMode.value === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
}
</script>

<template>
    <button type="button" @click="toggleLightDark"
        class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-app-border bg-app-bg hover:bg-app-card text-app-text transition-colors duration-200 cursor-pointer shrink-0"
        :aria-label="$t('litecrop.aria.toggleTheme')">
        <Icon name="tabler:moon-stars" class="text-lg shrink-0 inline-block light:hidden" aria-hidden="true" />
        <Icon name="tabler:sun-high" class="text-lg shrink-0 hidden light:inline-block" aria-hidden="true" />
    </button>
</template>