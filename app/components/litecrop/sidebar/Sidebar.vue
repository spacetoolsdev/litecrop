<script setup lang="ts">
const currentYear = new Date().getFullYear()
</script>

<template>
    <aside
        class="w-full md:w-80 bg-app-bg border-t md:border-t-0 md:border-l border-app-border flex flex-col shrink-0 overflow-y-auto max-h-[42dvh] md:max-h-full z-30">
        <LitecropSidebarCanvasSection />
        <LitecropSidebarTransformSection />
        <LitecropSidebarAlignSection />
        <LitecropSidebarImageSection />
        <LitecropSidebarExportSection />

        <div
            class="mt-auto border-t border-app-border px-4 py-3 text-center text-[11px] text-app-text-secondary leading-relaxed">
            <span>© {{ currentYear }} {{ $t('litecrop.name') }} - {{ $t('litecrop.footer') }}</span>
        </div>
    </aside>
</template>