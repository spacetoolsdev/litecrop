import type { LitecropCustomPreset } from '../types/litecrop'

const generatePresetId = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID()
    }
    return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

const isValidStoredPreset = (item: unknown): item is LitecropCustomPreset => {
    if (!item || typeof item !== 'object') return false
    const candidate = item as Record<string, unknown>
    return (
        typeof candidate.id === 'string' &&
        typeof candidate.name === 'string' &&
        candidate.name.trim().length > 0 &&
        typeof candidate.width === 'number' &&
        Number.isFinite(candidate.width) &&
        typeof candidate.height === 'number' &&
        Number.isFinite(candidate.height)
    )
}

export const useLitecropPresets = () => {
    const { t } = useI18n()
    const { showToast } = useLitecropToast()

    const customPresets = useState<LitecropCustomPreset[]>('litecrop-custom-presets', () => [])
    const presetsLoaded = useState<boolean>('litecrop-custom-presets-loaded', () => false)

    const persist = () => {
        if (!import.meta.client) return
        try {
            localStorage.setItem(LITECROP_CUSTOM_PRESETS_KEY, JSON.stringify(customPresets.value))
        } catch {
            showToast(t('litecrop.toast.storageError'), 'error')
        }
    }

    const loadPresets = () => {
        if (!import.meta.client || presetsLoaded.value) return
        presetsLoaded.value = true

        try {
            const raw = localStorage.getItem(LITECROP_CUSTOM_PRESETS_KEY)
            if (!raw) return
            const parsed = JSON.parse(raw)
            if (!Array.isArray(parsed)) return

            customPresets.value = parsed
                .filter(isValidStoredPreset)
                .slice(0, LITECROP_MAX_CUSTOM_PRESETS)
                .map(item => ({
                    id: item.id,
                    name: item.name.trim().slice(0, 40),
                    width: clampLitecrop(Math.round(item.width), LITECROP_MIN_CANVAS_SIZE, LITECROP_MAX_CANVAS_SIZE),
                    height: clampLitecrop(Math.round(item.height), LITECROP_MIN_CANVAS_SIZE, LITECROP_MAX_CANVAS_SIZE)
                }))
        } catch {
            customPresets.value = []
        }
    }

    const saveCustomPreset = (name: string, width: number, height: number, editId?: string | null): boolean => {
        const cleanName = name.trim().slice(0, 40)
        const cleanW = Math.round(width)
        const cleanH = Math.round(height)

        if (!cleanName || !Number.isFinite(cleanW) || !Number.isFinite(cleanH) || cleanW < LITECROP_MIN_CANVAS_SIZE || cleanH < LITECROP_MIN_CANVAS_SIZE) {
            showToast(t('litecrop.toast.presetInvalid'), 'error')
            return false
        }

        const clampedW = clampLitecrop(cleanW, LITECROP_MIN_CANVAS_SIZE, LITECROP_MAX_CANVAS_SIZE)
        const clampedH = clampLitecrop(cleanH, LITECROP_MIN_CANVAS_SIZE, LITECROP_MAX_CANVAS_SIZE)

        if (editId) {
            const index = customPresets.value.findIndex(item => item.id === editId)
            if (index === -1) return false
            const updated = [...customPresets.value]
            updated[index] = { id: editId, name: cleanName, width: clampedW, height: clampedH }
            customPresets.value = updated
            persist()
            showToast(t('litecrop.toast.presetUpdated'), 'success')
            return true
        }

        if (customPresets.value.length >= LITECROP_MAX_CUSTOM_PRESETS) {
            showToast(t('litecrop.toast.presetLimit', { max: LITECROP_MAX_CUSTOM_PRESETS }), 'error')
            return false
        }

        customPresets.value = [
            ...customPresets.value,
            {
                id: generatePresetId(),
                name: cleanName,
                width: clampedW,
                height: clampedH
            }
        ]
        persist()
        showToast(t('litecrop.toast.presetSaved'), 'success')
        return true
    }

    const deleteCustomPreset = (id: string) => {
        customPresets.value = customPresets.value.filter(item => item.id !== id)
        persist()
        showToast(t('litecrop.toast.presetDeleted'))
    }

    const canAddMorePresets = computed(() => customPresets.value.length < LITECROP_MAX_CUSTOM_PRESETS)

    onMounted(loadPresets)

    return {
        customPresets,
        canAddMorePresets,
        saveCustomPreset,
        deleteCustomPreset
    }
}