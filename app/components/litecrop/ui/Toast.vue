<script setup lang="ts">
import type { LitecropToastType } from '../../../types/litecrop'

const { toast } = useLitecropToast()

const dotClassMap: Record<LitecropToastType, string> = {
    info: 'bg-litecrop-brand',
    success: 'bg-litecrop-crop',
    error: 'bg-red-500'
}
</script>

<template>
    <ClientOnly>
        <Teleport to="body">
            <Transition enter-active-class="transition duration-200 ease-out"
                enter-from-class="translate-y-4 opacity-0" enter-to-class="translate-y-0 opacity-100"
                leave-active-class="transition duration-150 ease-in"
                leave-from-class="translate-y-0 opacity-100" leave-to-class="translate-y-4 opacity-0">
                <div v-if="toast.visible" role="status" aria-live="polite"
                    class="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-app-border bg-app-card px-3.5 py-2.5 text-xs text-app-text shadow-xl flex items-center gap-2 pointer-events-none">
                    <span :class="['h-2 w-2 rounded-full shrink-0', dotClassMap[toast.type]]" aria-hidden="true" />
                    <span>{{ toast.message }}</span>
                </div>
            </Transition>
        </Teleport>
    </ClientOnly>
</template>