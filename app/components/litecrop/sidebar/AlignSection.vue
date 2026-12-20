<script setup lang="ts">
import type { LitecropAlignType } from '../../../types/litecrop'

const { hasImage } = useLitecropState()
const { alignImage } = useLitecropImage()

const horizontalActions: Array<{ align: LitecropAlignType; icon: string; ariaKey: string }> = [
    { align: 'left', icon: 'tabler:layout-align-left', ariaKey: 'litecrop.aria.alignLeft' },
    { align: 'center-h', icon: 'tabler:layout-align-center', ariaKey: 'litecrop.aria.alignCenterH' },
    { align: 'right', icon: 'tabler:layout-align-right', ariaKey: 'litecrop.aria.alignRight' }
]

const verticalActions: Array<{ align: LitecropAlignType; icon: string; ariaKey: string }> = [
    { align: 'top', icon: 'tabler:layout-align-top', ariaKey: 'litecrop.aria.alignTop' },
    { align: 'center-v', icon: 'tabler:layout-align-middle', ariaKey: 'litecrop.aria.alignCenterV' },
    { align: 'bottom', icon: 'tabler:layout-align-bottom', ariaKey: 'litecrop.aria.alignBottom' }
]
</script>

<template>
    <section class="p-4 border-b border-app-border space-y-2.5">
        <h2 class="text-[11px] font-semibold uppercase tracking-wider text-app-text-secondary">
            {{ $t('litecrop.sidebar.alignTitle') }}
        </h2>

        <div class="grid grid-cols-7 gap-1 bg-code-editor p-1 rounded-md border border-app-border">
            <button v-for="action in horizontalActions" :key="action.align" type="button"
                :disabled="!hasImage" @click="alignImage(action.align)"
                :title="$t(action.ariaKey)"
                :aria-label="$t(action.ariaKey)"
                class="h-7 rounded hover:bg-app-card text-app-text flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none">
                <Icon :name="action.icon" class="text-base" aria-hidden="true" />
            </button>

            <div class="w-px bg-app-border my-1 mx-auto" aria-hidden="true" />

            <button v-for="action in verticalActions" :key="action.align" type="button"
                :disabled="!hasImage" @click="alignImage(action.align)"
                :title="$t(action.ariaKey)"
                :aria-label="$t(action.ariaKey)"
                class="h-7 rounded hover:bg-app-card text-app-text flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none">
                <Icon :name="action.icon" class="text-base" aria-hidden="true" />
            </button>
        </div>

        <button type="button" :disabled="!hasImage" @click="alignImage('center-both')"
            class="w-full h-8 px-3 rounded-md border border-app-border bg-app-card/60 hover:bg-app-card text-xs font-medium text-app-text flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
            <Icon name="tabler:focus-centered" class="text-base text-litecrop-brand" aria-hidden="true" />
            <span>{{ $t('litecrop.sidebar.centerBoth') }}</span>
        </button>
    </section>
</template>