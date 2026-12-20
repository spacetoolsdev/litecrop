<script setup lang="ts">
const localePath = useLocalePath()
const { site } = useAppConfig()

const {
    canvasWidth,
    canvasHeight,
    hasImage,
    cropMode,
    isExporting,
    activeExportFormatMeta
} = useLitecropState()

const {
    loadFile,
    setCropMode,
    exportImage
} = useLitecropImage()

const fileInputRef = useTemplateRef<HTMLInputElement>('fileInput')

const openFilePicker = () => {
    fileInputRef.value?.click()
}

const onFileChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) {
        loadFile(file, 'load')
    }
    target.value = ''
}
</script>

<template>
    <header class="shrink-0 z-40 w-full h-14 border-b border-app-border bg-app-bg">
        <div class="flex h-full w-full items-center justify-between gap-2 px-3 sm:px-4">
            <div class="flex items-center gap-3 min-w-0">
                <NuxtLink :to="localePath('/litecrop')"
                    class="flex items-center gap-2 cursor-pointer select-none shrink-0"
                    :aria-label="$t('litecrop.aria.logoHome')">
                    <img src="/litecrop/logo-dark.svg" :alt="`${$t('litecrop.name')} - ${site.name}`"
                        class="h-5 sm:h-6 w-auto block light:hidden" />
                    <img src="/litecrop/logo-light.svg" :alt="`${$t('litecrop.name')} - ${site.name}`"
                        class="h-5 sm:h-6 w-auto hidden light:block" />
                </NuxtLink>

                <span
                    class="hidden lg:inline-flex items-center border-l border-app-border pl-3 text-xs font-mono text-app-text-secondary whitespace-nowrap">
                    {{ $t('litecrop.header.dimensionsLabel', { width: canvasWidth, height: canvasHeight }) }}
                </span>
            </div>

            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />

                <button type="button" :disabled="!hasImage" @click="setCropMode(!cropMode)"
                    :aria-label="$t('litecrop.aria.cropTool')"
                    :aria-pressed="cropMode"
                    :title="$t('litecrop.aria.cropTool')"
                    :class="[
                        'inline-flex h-9 items-center justify-center gap-1.5 px-2.5 rounded-md border text-xs font-medium transition-colors duration-200 cursor-pointer select-none disabled:opacity-40 disabled:pointer-events-none',
                        cropMode
                            ? 'border-litecrop-crop bg-litecrop-crop/15 text-litecrop-crop'
                            : 'border-app-border bg-app-bg hover:bg-app-card text-app-text'
                    ]">
                    <Icon name="tabler:crop" class="text-base text-litecrop-crop shrink-0"
                        aria-hidden="true" />
                    <span class="hidden md:inline">{{ $t('litecrop.header.crop') }}</span>
                    <kbd
                        class="hidden xl:inline-block rounded border border-app-border bg-app-card px-1 py-0.5 text-[10px] font-mono leading-none text-app-text-secondary">
                        C
                    </kbd>
                </button>

                <button type="button" @click="openFilePicker"
                    :aria-label="$t('litecrop.header.loadImage')"
                    :title="$t('litecrop.header.loadImage')"
                    class="inline-flex h-9 items-center justify-center gap-1.5 px-2.5 rounded-md border border-app-border bg-app-bg hover:bg-app-card text-xs font-medium text-app-text transition-colors duration-200 cursor-pointer select-none">
                    <Icon name="tabler:upload" class="text-base text-litecrop-brand shrink-0" aria-hidden="true" />
                    <span class="hidden md:inline">{{ $t('litecrop.header.loadImage') }}</span>
                </button>

                <button type="button" :disabled="!hasImage || isExporting" @click="exportImage"
                    :aria-label="`${$t('litecrop.header.export')} ${activeExportFormatMeta.label}`"
                    :title="`${$t('litecrop.header.export')} ${activeExportFormatMeta.label}`"
                    class="inline-flex h-9 items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-md bg-litecrop-brand hover:bg-litecrop-brand-hover text-xs font-medium text-white transition-colors duration-200 cursor-pointer select-none disabled:opacity-40 disabled:pointer-events-none">
                    <Icon :name="isExporting ? 'tabler:loader-2' : 'tabler:download'"
                        :class="['text-base shrink-0', isExporting ? 'animate-spin' : '']" aria-hidden="true" />
                    <span class="hidden md:inline">
                        {{ $t('litecrop.header.export') }} {{ activeExportFormatMeta.label }}
                    </span>
                </button>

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