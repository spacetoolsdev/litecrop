<script setup lang="ts">
const localePath = useLocalePath()
const { site } = useAppConfig()

const {
    view,
    canvasWidth,
    canvasHeight,
    hasImage,
    cropMode,
    isExporting,
    activeExportFormatMeta
} = useLitecropState()

const {
    goToStart,
    setCropMode,
    exportImage
} = useLitecropImage()

const fileInputRef = useTemplateRef<HTMLInputElement>('fileInput')
const { openFilePicker, onFileChange } = useLitecropFilePicker(fileInputRef)

const isEditor = computed(() => view.value === 'editor')
</script>

<template>
    <header class="shrink-0 z-40 w-full h-14 border-b border-app-border bg-app-bg">
        <div class="flex h-full w-full items-center justify-between gap-2 px-3 sm:px-4">
            <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <NuxtLink :to="localePath('/litecrop')" @click="isEditor && goToStart()"
                    class="flex items-center gap-2 cursor-pointer select-none shrink-0"
                    :aria-label="$t('litecrop.aria.logoHome')">
                    <img src="/litecrop/logo-dark.svg" :alt="`${$t('litecrop.name')} - ${site.name}`"
                        class="h-5 sm:h-6 w-auto block light:hidden" />

                    <img src="/litecrop/logo-light.svg" :alt="`${$t('litecrop.name')} - ${site.name}`"
                        class="h-5 sm:h-6 w-auto hidden light:block" />
                </NuxtLink>

                <template v-if="isEditor">
                    <div class="h-5 w-px bg-app-border shrink-0" aria-hidden="true" />

                    <LitecropUiButton variant="ghost" size="sm" :aria-label="$t('litecrop.aria.backToStart')"
                        :title="$t('litecrop.aria.backToStart')" @click="goToStart">
                        <Icon name="tabler:layout-grid" class="text-base shrink-0" aria-hidden="true" />
                        <span class="hidden md:inline">{{ $t('litecrop.header.backToStart') }}</span>
                    </LitecropUiButton>

                    <span
                        class="hidden lg:inline-flex items-center border-l border-app-border pl-3 text-xs text-app-text-secondary whitespace-nowrap">
                        {{ $t('litecrop.header.dimensionsLabel', { width: canvasWidth, height: canvasHeight }) }}
                    </span>
                </template>
            </div>

            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />

                <LitecropUiButton v-if="isEditor && hasImage" variant="outline" size="lg" tone="crop" :active="cropMode"
                    :aria-label="$t('litecrop.aria.cropTool')" :aria-pressed="cropMode"
                    :title="$t('litecrop.aria.cropTool')" @click="setCropMode(!cropMode)">
                    <Icon name="tabler:crop" class="text-base text-litecrop-crop shrink-0" aria-hidden="true" />
                    <span class="hidden md:inline">{{ $t('litecrop.header.crop') }}</span>
                    <kbd
                        class="hidden xl:inline-block rounded border border-app-border bg-app-card px-1 py-0.5 text-[10px] font-mono leading-none text-app-text-secondary">
                        C
                    </kbd>
                </LitecropUiButton>

                <LitecropUiButton variant="outline" size="lg" :aria-label="$t('litecrop.header.loadImage')"
                    :title="$t('litecrop.header.loadImage')" @click="openFilePicker">
                    <Icon name="tabler:upload" class="text-base text-litecrop-brand shrink-0" aria-hidden="true" />
                    <span class="hidden md:inline">{{ $t('litecrop.header.loadImage') }}</span>
                </LitecropUiButton>

                <LitecropUiButton v-if="isEditor && hasImage" variant="primary" size="lg" :disabled="isExporting"
                    :aria-label="`${$t('litecrop.header.export')} ${activeExportFormatMeta.label}`"
                    :title="`${$t('litecrop.header.export')} ${activeExportFormatMeta.label}`" @click="exportImage">
                    <Icon :name="isExporting ? 'tabler:loader-2' : 'tabler:download'"
                        :class="['text-base shrink-0', isExporting ? 'animate-spin' : '']" aria-hidden="true" />
                    <span class="hidden md:inline">
                        {{ $t('litecrop.header.export') }} {{ activeExportFormatMeta.label }}
                    </span>
                </LitecropUiButton>

                <div class="hidden sm:block h-5 w-px bg-app-border mx-0.5" aria-hidden="true" />

                <div class="flex items-center gap-1.5">
                    <LitecropCommonLanguageToggle />
                    <LitecropCommonThemeToggle />
                    <LitecropCommonHomeButton />
                    <LitecropCommonGithubButton class="hidden sm:inline-flex" />
                </div>
            </div>
        </div>
    </header>
</template>