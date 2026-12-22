<script setup lang="ts">
import type { LitecropSidebarTab } from '../../../types/litecrop'

const currentYear = new Date().getFullYear()
const { activeSidebarTab } = useLitecropState()

const tabs: Array<{ key: LitecropSidebarTab; labelKey: string; icon: string }> = [
    { key: 'canvas', labelKey: 'litecrop.sidebar.tabs.canvas', icon: 'tabler:aspect-ratio' },
    { key: 'edit', labelKey: 'litecrop.sidebar.tabs.edit', icon: 'tabler:adjustments' },
    { key: 'export', labelKey: 'litecrop.sidebar.tabs.export', icon: 'tabler:download' }
]
</script>

<template>
    <aside
        class="w-full md:w-80 bg-app-bg border-t md:border-t-0 md:border-l border-app-border flex flex-col shrink-0 overflow-hidden max-h-[42dvh] md:max-h-full z-30">
        <div role="tablist" class="shrink-0 grid grid-cols-3 gap-1 border-b border-app-border p-1.5 bg-app-bg">
            <LitecropUiButton v-for="tab in tabs" :key="tab.key" role="tab"
                :aria-selected="activeSidebarTab === tab.key"
                :variant="activeSidebarTab === tab.key ? 'default' : 'ghost'" :active="activeSidebarTab === tab.key"
                size="md" block @click="activeSidebarTab = tab.key">
                <Icon :name="tab.icon" class="text-sm shrink-0" aria-hidden="true" />
                <span class="truncate">{{ $t(tab.labelKey) }}</span>
            </LitecropUiButton>
        </div>

        <div role="tabpanel" class="flex-1 min-h-0 overflow-y-auto flex flex-col">
            <LitecropSidebarCanvasSection v-if="activeSidebarTab === 'canvas'" />

            <template v-else-if="activeSidebarTab === 'edit'">
                <LitecropSidebarTransformSection />
                <LitecropSidebarAlignSection />
                <LitecropSidebarImageSection />
            </template>

            <LitecropSidebarExportSection v-else />

            <div
                class="mt-auto border-t border-app-border px-4 py-3 text-center text-[11px] text-app-text-secondary leading-relaxed">
                <span>© {{ currentYear }} {{ $t('litecrop.name') }} - {{ $t('litecrop.footer') }}</span>
            </div>
        </div>
    </aside>
</template>