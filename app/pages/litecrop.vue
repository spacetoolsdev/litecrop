<script setup lang="ts">
definePageMeta({
    layout: 'litecrop'
})

const { t, locale } = useI18n()
const { site } = useAppConfig()
const ogImageUrl = `${site.url}/litecrop/og-image.png`

useSeoMeta({
    title: () => t('litecrop.seo.title'),
    description: () => t('litecrop.seo.description'),
    ogTitle: () => t('litecrop.seo.title'),
    ogDescription: () => t('litecrop.seo.description'),
    ogImage: ogImageUrl,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: () => t('litecrop.seo.ogAlt')
})

useSchemaOrg([
    defineSoftwareApp({
        '@type': 'WebApplication',
        name: () => `${t('litecrop.name')} - ${site.name}`,
        description: () => t('litecrop.seo.description'),
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        inLanguage: () => locale.value,
        offers: {
            price: 0,
            priceCurrency: 'USD'
        }
    })
])

const { view } = useLitecropState()
useLitecropShortcuts()
</script>

<template>
    <main class="flex-1 min-h-0 w-full flex flex-col md:flex-row overflow-hidden">
        <LitecropStart v-if="view === 'start'" />
        <template v-else>
            <LitecropWorkspace />
            <LitecropSidebar />
        </template>
        <LitecropUiToast />
    </main>
</template>