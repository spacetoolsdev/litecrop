import type {
    LitecropCanvasPreset,
    LitecropCropRatioOption,
    LitecropExportFormat,
    LitecropExportFormatOption
} from '../types/litecrop'

export const LITECROP_MIN_CANVAS_SIZE = 1
export const LITECROP_MAX_CANVAS_SIZE = 16000
export const LITECROP_DEFAULT_CANVAS_WIDTH = 1080
export const LITECROP_DEFAULT_CANVAS_HEIGHT = 1080

export const LITECROP_MIN_IMAGE_SIZE = 1
export const LITECROP_MIN_INTERACTIVE_SIZE = 10
export const LITECROP_MIN_CROP_SIZE = 4

export const LITECROP_MIN_SCALE_PERCENT = 5
export const LITECROP_MAX_SCALE_PERCENT = 300

export const LITECROP_MIN_ZOOM_MULTIPLIER = 0.25
export const LITECROP_MAX_ZOOM_MULTIPLIER = 4
export const LITECROP_ZOOM_STEP = 0.25

export const LITECROP_DEFAULT_EXPORT_QUALITY = 92
export const LITECROP_MAX_HISTORY_STEPS = 12
export const LITECROP_JPEG_FALLBACK_BG = '#ffffff'

export const LITECROP_CUSTOM_PRESETS_KEY = 'spacetools_litecrop_custom_sizes_v1'
export const LITECROP_MAX_CUSTOM_PRESETS = 24

export const LITECROP_CANVAS_PRESETS: LitecropCanvasPreset[] = [
    {
        id: 'square',
        labelKey: 'litecrop.presets.square',
        ratioLabel: '1:1',
        width: 1080,
        height: 1080
    },
    {
        id: 'portrait',
        labelKey: 'litecrop.presets.portrait',
        ratioLabel: '4:5',
        width: 1080,
        height: 1350
    },
    {
        id: 'story',
        labelKey: 'litecrop.presets.story',
        ratioLabel: '9:16',
        width: 1080,
        height: 1920
    },
    {
        id: 'landscape',
        labelKey: 'litecrop.presets.landscape',
        ratioLabel: '16:9',
        width: 1920,
        height: 1080
    },
        {
        id: 'og',
        labelKey: 'litecrop.presets.og',
        ratioLabel: 'OG',
        width: 1200,
        height: 630
    },
    {
        id: 'youtube',
        labelKey: 'litecrop.presets.youtube',
        ratioLabel: 'YT',
        width: 1280,
        height: 720
    }
]

export const LITECROP_CROP_RATIOS: LitecropCropRatioOption[] = [
    { key: 'free', labelKey: 'litecrop.crop.ratioFree', value: null },
    { key: '1:1', value: 1 },
    { key: '4:5', value: 4 / 5 },
    { key: '16:9', value: 16 / 9 },
    { key: '9:16', value: 9 / 16 },
    { key: '4:3', value: 4 / 3 },
    { key: '3:2', value: 3 / 2 }
]

export const LITECROP_EXPORT_FORMATS: LitecropExportFormatOption[] = [
    {
        value: 'image/png',
        label: 'PNG',
        ext: 'png',
        supportsTransparency: true,
        supportsQuality: false
    },
    {
        value: 'image/webp',
        label: 'WebP',
        ext: 'webp',
        supportsTransparency: true,
        supportsQuality: true
    },
        {
        value: 'image/jpeg',
        label: 'JPEG',
        ext: 'jpg',
        supportsTransparency: false,
        supportsQuality: true
    }
]

export const getLitecropFormatMeta = (format: LitecropExportFormat): LitecropExportFormatOption => {
    return LITECROP_EXPORT_FORMATS.find(item => item.value === format) ?? LITECROP_EXPORT_FORMATS[0]!
}