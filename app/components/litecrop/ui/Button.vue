<script setup lang="ts">
type ButtonVariant = 'default' | 'outline' | 'primary' | 'crop' | 'crop-soft' | 'ghost'
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'
type ButtonTone = 'brand' | 'crop'

const props = withDefaults(defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    tone?: ButtonTone
    active?: boolean
    square?: boolean
    block?: boolean
    disabled?: boolean
}>(), {
    variant: 'default',
    size: 'md',
    tone: 'brand',
    active: false,
    square: false,
    block: false,
    disabled: false
})

const sizeClasses: Record<ButtonSize, string> = {
    xs: 'h-6 text-[11px] rounded',
    sm: 'h-7 text-[11px] rounded',
    md: 'h-8 text-xs rounded-md',
    lg: 'h-9 text-xs rounded-md'
}

const squareClasses: Record<ButtonSize, string> = {
    xs: 'w-6',
    sm: 'w-7',
    md: 'w-8',
    lg: 'w-9'
}

const paddingClasses: Record<ButtonSize, string> = {
    xs: 'px-2 gap-1',
    sm: 'px-2 gap-1',
    md: 'px-3 gap-2',
    lg: 'px-3 gap-1.5'
}

const variantClasses = computed(() => {
    if (props.active && (props.variant === 'default' || props.variant === 'outline')) {
        return props.tone === 'crop'
            ? 'border border-litecrop-crop bg-litecrop-crop/15 text-litecrop-crop'
            : 'border border-litecrop-brand bg-litecrop-brand/15 text-litecrop-brand'
    }

    switch (props.variant) {
        case 'outline':
            return 'border border-app-border bg-app-bg hover:bg-app-card text-app-text'
        case 'primary':
            return 'bg-litecrop-brand hover:bg-litecrop-brand-hover text-white'
        case 'crop':
            return 'bg-litecrop-crop hover:bg-litecrop-crop-hover text-white'
        case 'crop-soft':
            return 'border border-litecrop-crop/40 bg-litecrop-crop/10 hover:bg-litecrop-crop/20 text-litecrop-crop'
        case 'ghost':
            return 'text-app-text-secondary hover:text-app-text hover:bg-app-text/10'
        default:
            return 'border border-app-border bg-app-card/50 hover:bg-app-card text-app-text'
    }
})
</script>

<template>
    <button type="button" :disabled="disabled" :class="[
        'inline-flex items-center justify-center font-medium transition-colors duration-200 cursor-pointer select-none disabled:opacity-40 disabled:pointer-events-none shrink-0',
        sizeClasses[size],
        square ? squareClasses[size] : paddingClasses[size],
        block ? 'w-full' : '',
        variantClasses
    ]">
        <slot />
    </button>
</template>