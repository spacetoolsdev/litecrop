import type {
    LitecropBgType,
    LitecropCropRatioKey,
    LitecropExportFormat,
    LitecropRect,
    LitecropSidebarTab,
    LitecropView
} from '../types/litecrop'

export const useLitecropState = () => {
    const canvasWidth = useState<number>('litecrop-canvas-width', () => LITECROP_DEFAULT_CANVAS_WIDTH)
    const canvasHeight = useState<number>('litecrop-canvas-height', () => LITECROP_DEFAULT_CANVAS_HEIGHT)
    const matchImageSize = useState<boolean>('litecrop-match-image-size', () => false)
    const bgType = useState<LitecropBgType>('litecrop-bg-type', () => 'transparent')
    const bgColor = useState<string>('litecrop-bg-color', () => '#000000')

    const hasImage = useState<boolean>('litecrop-has-image', () => false)
    const isModified = useState<boolean>('litecrop-is-modified', () => false)
    const fileName = useState<string>('litecrop-file-name', () => '')
    const naturalWidth = useState<number>('litecrop-natural-width', () => 0)
    const naturalHeight = useState<number>('litecrop-natural-height', () => 0)

    const imgX = useState<number>('litecrop-img-x', () => 0)
    const imgY = useState<number>('litecrop-img-y', () => 0)
    const imgWidth = useState<number>('litecrop-img-width', () => 0)
    const imgHeight = useState<number>('litecrop-img-height', () => 0)
    const lockAspect = useState<boolean>('litecrop-lock-aspect', () => true)

    const cropMode = useState<boolean>('litecrop-crop-mode', () => false)
    const cropRect = useState<LitecropRect | null>('litecrop-crop-rect', () => null)
    const cropRatioKey = useState<LitecropCropRatioKey>('litecrop-crop-ratio-key', () => 'free')

    const fitScale = useState<number>('litecrop-fit-scale', () => 1)
    const zoomMultiplier = useState<number>('litecrop-zoom-multiplier', () => 1)

    const guideV = useState<boolean>('litecrop-guide-v', () => false)
    const guideH = useState<boolean>('litecrop-guide-h', () => false)
    const isInteracting = useState<boolean>('litecrop-is-interacting', () => false)

    const exportFormat = useState<LitecropExportFormat>('litecrop-export-format', () => 'image/png')
    const exportQuality = useState<number>('litecrop-export-quality', () => LITECROP_DEFAULT_EXPORT_QUALITY)
    const estimatedBytes = useState<number | null>('litecrop-estimated-bytes', () => null)
    const isEstimating = useState<boolean>('litecrop-is-estimating', () => false)
    const isExporting = useState<boolean>('litecrop-is-exporting', () => false)
    const copiedImage = useState<boolean>('litecrop-copied-image', () => false)
    const historyIndex = useState<number>('litecrop-history-index', () => -1)
    const historyLength = useState<number>('litecrop-history-length', () => 0)
    const view = useState<LitecropView>('litecrop-view', () => 'start')
    const activeSidebarTab = useState<LitecropSidebarTab>('litecrop-sidebar-tab', () => 'canvas')
    const viewScale = computed(() => fitScale.value * zoomMultiplier.value)

    const viewZoomPercent = computed(() => Math.round(viewScale.value * 100))

    const currentScalePercent = computed(() => {
        if (naturalWidth.value <= 0) return 100
        return Math.round((imgWidth.value / naturalWidth.value) * 100)
    })

    const activeCropRatio = computed(() => {
        return LITECROP_CROP_RATIOS.find(item => item.key === cropRatioKey.value)?.value ?? null
    })

    const activeExportFormatMeta = computed(() => getLitecropFormatMeta(exportFormat.value))

    const hasValidCropSelection = computed(() => {
        return !!cropRect.value && cropRect.value.w >= 2 && cropRect.value.h >= 2
    })

    const cropOutputSize = computed(() => {
        if (!cropRect.value) return null
        return getLitecropCropOutputSize(
            cropRect.value,
            imgWidth.value,
            imgHeight.value,
            naturalWidth.value,
            naturalHeight.value
        )
    })

    const visibleBounds = computed(() => {
        return getLitecropVisibleBounds(
            canvasWidth.value,
            canvasHeight.value,
            imgX.value,
            imgY.value,
            imgWidth.value,
            imgHeight.value
        )
    })

    const canUndo = computed(() => historyIndex.value > 0)
    const canRedo = computed(() => {
        return historyIndex.value >= 0 && historyIndex.value < historyLength.value - 1
    })

    return {
        canvasWidth,
        canvasHeight,
        matchImageSize,
        bgType,
        bgColor,
        hasImage,
        isModified,
        fileName,
        naturalWidth,
        naturalHeight,
        imgX,
        imgY,
        imgWidth,
        imgHeight,
        lockAspect,
        cropMode,
        cropRect,
        cropRatioKey,
        fitScale,
        zoomMultiplier,
        guideV,
        guideH,
        isInteracting,
        exportFormat,
        exportQuality,
        estimatedBytes,
        isEstimating,
        isExporting,
        copiedImage,
        historyIndex,
        historyLength,
        view,
        activeSidebarTab,
        viewScale,
        viewZoomPercent,
        currentScalePercent,
        activeCropRatio,
        activeExportFormatMeta,
        hasValidCropSelection,
        cropOutputSize,
        visibleBounds,
        canUndo,
        canRedo
    }
}