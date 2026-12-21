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
    <LitecropUiSidebarSection :title="$t('litecrop.sidebar.alignTitle')">
        <div class="grid grid-cols-7 gap-1 bg-code-editor p-1 rounded-md border border-app-border">
            <LitecropUiButton v-for="action in horizontalActions" :key="action.align" variant="ghost" size="sm" block
                :disabled="!hasImage" :title="$t(action.ariaKey)" :aria-label="$t(action.ariaKey)"
                @click="alignImage(action.align)">
                <Icon :name="action.icon" class="text-base" aria-hidden="true" />
            </LitecropUiButton>

            <div class="w-px bg-app-border my-1 mx-auto" aria-hidden="true" />

            <LitecropUiButton v-for="action in verticalActions" :key="action.align" variant="ghost" size="sm" block
                :disabled="!hasImage" :title="$t(action.ariaKey)" :aria-label="$t(action.ariaKey)"
                @click="alignImage(action.align)">
                <Icon :name="action.icon" class="text-base" aria-hidden="true" />
            </LitecropUiButton>
        </div>

        <LitecropUiButton size="md" block :disabled="!hasImage" @click="alignImage('center-both')">
            <Icon name="tabler:focus-centered" class="text-base text-litecrop-brand" aria-hidden="true" />
            <span>{{ $t('litecrop.sidebar.centerBoth') }}</span>
        </LitecropUiButton>
    </LitecropUiSidebarSection>
</template>