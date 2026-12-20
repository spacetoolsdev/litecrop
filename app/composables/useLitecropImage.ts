import type {
    LitecropAlignType,
    LitecropCropRatioKey,
    LitecropFitMode,
    LitecropHistorySnapshot,
    LitecropImageAsset,
    LitecropTransformMode
} from '../types/litecrop'
import {
    LITECROP_CROP_RATIOS,
    LITECROP_MAX_CANVAS_SIZE,
    LITECROP_MAX_HISTORY_STEPS,
    LITECROP_MIN_CANVAS_SIZE,
    LITECROP_MIN_IMAGE_SIZE
} from '../utils/litecropConstants'
import {
    calculateLitecropAlignedPosition,
    calculateLitecropFitDimensions,
    calculateLitecropSourceRect,
    clampLitecrop,
    fitCropRectToRatio
} from '../utils/litecropGeometry'
import {
    buildLitecropFilename,
    createLitecropCroppedBlob,
    createLitecropTransformedBlob,
    exportLitecropBlob,
    formatLitecropBytes,
    loadLitecropImage
} from '../utils/litecropCanvas'

// Objetos de navegador ficam fora do useState para evitar erro de serializacao no SSR
const originalAsset = shallowRef<LitecropImageAsset | null>(null)
const activeAsset = shallowRef<LitecropImageAsset | null>(null)
let originalBlob: Blob | null = null
let historySnapshots: LitecropHistorySnapshot[] = []
let estimateTimer: ReturnType<typeof setTimeout> | null = null
let copiedTimer: ReturnType<typeof setTimeout> | null = null
let estimateSeq = 0

// Limite de ~25 MP para evitar travar a interface com re-encode automatico
const AUTO_ESTIMATE_MAX_PIXELS = 25_000_000

const revokeIfUnused = (url?: string | null) => {
    if (!import.meta.client || !url) return
    if (url === originalAsset.value?.objectUrl) return
    if (url === activeAsset.value?.objectUrl) return
    URL.revokeObjectURL(url)
}

export const useLitecropImage = () => {
    const { t } = useI18n()
    const { showToast } = useLitecropToast()
    const state = useLitecropState()

    const pushHistorySnapshot = (blob: Blob) => {
        if (state.historyIndex.value < historySnapshots.length - 1) {
            historySnapshots = historySnapshots.slice(0, state.historyIndex.value + 1)
        }

        historySnapshots.push({
            blob,
            naturalWidth: state.naturalWidth.value,
            naturalHeight: state.naturalHeight.value,
            canvasWidth: state.canvasWidth.value,
            canvasHeight: state.canvasHeight.value,
            imgX: state.imgX.value,
            imgY: state.imgY.value,
            imgWidth: state.imgWidth.value,
            imgHeight: state.imgHeight.value,
            isModified: state.isModified.value
        })

        if (historySnapshots.length > LITECROP_MAX_HISTORY_STEPS) {
            historySnapshots.shift()
        }

        state.historyLength.value = historySnapshots.length
        state.historyIndex.value = historySnapshots.length - 1
    }

    const scheduleSizeEstimate = (immediate = false) => {
        if (!import.meta.client) return
        if (estimateTimer) {
            clearTimeout(estimateTimer)
            estimateTimer = null
        }

        if (!activeAsset.value || !state.hasImage.value || state.isInteracting.value) {
            if (!state.hasImage.value) state.estimatedBytes.value = null
            return
        }

        if (state.canvasWidth.value * state.canvasHeight.value > AUTO_ESTIMATE_MAX_PIXELS) {
            state.estimatedBytes.value = null
            return
        }

        const runEstimate = async () => {
            const currentSeq = ++estimateSeq
            const currentImage = activeAsset.value?.element
            if (!currentImage) return

            state.isEstimating.value = true
            try {
                const blob = await exportLitecropBlob(
                    {
                        canvasWidth: state.canvasWidth.value,
                        canvasHeight: state.canvasHeight.value,
                        bgType: state.bgType.value,
                        bgColor: state.bgColor.value,
                        image: currentImage,
                        imgX: state.imgX.value,
                        imgY: state.imgY.value,
                        imgWidth: state.imgWidth.value,
                        imgHeight: state.imgHeight.value
                    },
                    state.exportFormat.value,
                    state.exportQuality.value
                )
                if (currentSeq === estimateSeq) {
                    state.estimatedBytes.value = blob.size
                }
            } catch {
                if (currentSeq === estimateSeq) {
                    state.estimatedBytes.value = null
                }
            } finally {
                if (currentSeq === estimateSeq) {
                    state.isEstimating.value = false
                }
            }
        }

        if (immediate) {
            runEstimate()
        } else {
            estimateTimer = setTimeout(runEstimate, 350)
        }
    }

    const loadFile = async (file: File | Blob, source: 'load' | 'paste' = 'load') => {
        if (!import.meta.client) return
        if (!file || !file.type.startsWith('image/')) {
            showToast(t('litecrop.toast.invalidFile'), 'error')
            return
        }

        const nextUrl = URL.createObjectURL(file)
        try {
            const element = await loadLitecropImage(nextUrl)
            const prevOriginalUrl = originalAsset.value?.objectUrl
            const prevActiveUrl = activeAsset.value?.objectUrl
            const resolvedName = file instanceof File ? file.name : 'screenshot.png'

            const asset: LitecropImageAsset = {
                element,
                objectUrl: nextUrl,
                naturalWidth: element.naturalWidth,
                naturalHeight: element.naturalHeight,
                fileName: resolvedName,
                mimeType: file.type
            }

            originalAsset.value = asset
            activeAsset.value = asset
            originalBlob = file

            if (prevOriginalUrl && prevOriginalUrl !== nextUrl) URL.revokeObjectURL(prevOriginalUrl)
            if (prevActiveUrl && prevActiveUrl !== prevOriginalUrl && prevActiveUrl !== nextUrl) {
                URL.revokeObjectURL(prevActiveUrl)
            }

            state.naturalWidth.value = element.naturalWidth
            state.naturalHeight.value = element.naturalHeight
            state.imgWidth.value = element.naturalWidth
            state.imgHeight.value = element.naturalHeight
            state.fileName.value = resolvedName
            state.hasImage.value = true
            state.isModified.value = false
            state.cropMode.value = false
            state.cropRect.value = null
            state.cropRatioKey.value = 'free'
            state.zoomMultiplier.value = 1

            if (state.matchImageSize.value) {
                state.canvasWidth.value = element.naturalWidth
                state.canvasHeight.value = element.naturalHeight
                state.imgX.value = 0
                state.imgY.value = 0
            } else {
                state.imgX.value = Math.round((state.canvasWidth.value - element.naturalWidth) / 2)
                state.imgY.value = Math.round((state.canvasHeight.value - element.naturalHeight) / 2)
            }

            historySnapshots = []
            state.historyIndex.value = -1
            state.historyLength.value = 0
            pushHistorySnapshot(file)

            scheduleSizeEstimate(true)

            const toastKey = source === 'paste'
                ? 'litecrop.toast.imagePasted'
                : 'litecrop.toast.imageLoaded'
            showToast(
                t(toastKey, { width: element.naturalWidth, height: element.naturalHeight }),
                'success'
            )
        } catch {
            URL.revokeObjectURL(nextUrl)
            showToast(t('litecrop.toast.loadError'), 'error')
        }
    }

    const applyCanvasDimensions = (width: number, height: number) => {
        if (state.matchImageSize.value) {
            state.matchImageSize.value = false
        }
        state.canvasWidth.value = clampLitecrop(
            Math.round(width) || LITECROP_MIN_CANVAS_SIZE,
            LITECROP_MIN_CANVAS_SIZE,
            LITECROP_MAX_CANVAS_SIZE
        )
        state.canvasHeight.value = clampLitecrop(
            Math.round(height) || LITECROP_MIN_CANVAS_SIZE,
            LITECROP_MIN_CANVAS_SIZE,
            LITECROP_MAX_CANVAS_SIZE
        )
        state.cropRect.value = null
        scheduleSizeEstimate()
    }

    const setMatchImageSize = (enabled: boolean) => {
        state.matchImageSize.value = enabled
        if (enabled && state.hasImage.value) {
            state.canvasWidth.value = state.naturalWidth.value
            state.canvasHeight.value = state.naturalHeight.value
            state.imgWidth.value = state.naturalWidth.value
            state.imgHeight.value = state.naturalHeight.value
            state.imgX.value = 0
            state.imgY.value = 0
            state.cropRect.value = null
            scheduleSizeEstimate()
            showToast(
                t('litecrop.toast.canvasMatched', {
                    width: state.canvasWidth.value,
                    height: state.canvasHeight.value
                })
            )
        }
    }

    const applyCanvasPreset = (width: number, height: number) => {
        state.matchImageSize.value = false
        state.canvasWidth.value = width
        state.canvasHeight.value = height
        state.cropRect.value = null
        if (state.hasImage.value) {
            state.imgX.value = Math.round((width - state.imgWidth.value) / 2)
            state.imgY.value = Math.round((height - state.imgHeight.value) / 2)
        }
        scheduleSizeEstimate()
    }

    const swapCanvasDimensions = () => {
        state.matchImageSize.value = false
        const prevW = state.canvasWidth.value
        state.canvasWidth.value = state.canvasHeight.value
        state.canvasHeight.value = prevW
        state.cropRect.value = null
        scheduleSizeEstimate()
    }

    const alignImage = (align: LitecropAlignType) => {
        if (!state.hasImage.value) return
        const pos = calculateLitecropAlignedPosition(
            align,
            state.canvasWidth.value,
            state.canvasHeight.value,
            state.imgX.value,
            state.imgY.value,
            state.imgWidth.value,
            state.imgHeight.value
        )
        state.imgX.value = pos.x
        state.imgY.value = pos.y
        scheduleSizeEstimate()
    }

    const fitImage = (mode: LitecropFitMode) => {
        if (!state.hasImage.value) return
        const rect = calculateLitecropFitDimensions(
            mode,
            state.canvasWidth.value,
            state.canvasHeight.value,
            state.naturalWidth.value,
            state.naturalHeight.value
        )
        state.imgX.value = rect.x
        state.imgY.value = rect.y
        state.imgWidth.value = rect.w
        state.imgHeight.value = rect.h
        state.cropRect.value = null
        scheduleSizeEstimate()
    }

    const setImageWidth = (rawWidth: number) => {
        if (!state.hasImage.value) return
        const nextW = Math.max(LITECROP_MIN_IMAGE_SIZE, Math.round(rawWidth) || 1)
        if (state.lockAspect.value && state.naturalWidth.value > 0) {
            const ratio = state.naturalHeight.value / state.naturalWidth.value
            state.imgHeight.value = Math.max(LITECROP_MIN_IMAGE_SIZE, Math.round(nextW * ratio))
        }
        state.imgWidth.value = nextW
        scheduleSizeEstimate()
    }

    const setImageHeight = (rawHeight: number) => {
        if (!state.hasImage.value) return
        const nextH = Math.max(LITECROP_MIN_IMAGE_SIZE, Math.round(rawHeight) || 1)
        if (state.lockAspect.value && state.naturalHeight.value > 0) {
            const ratio = state.naturalWidth.value / state.naturalHeight.value
            state.imgWidth.value = Math.max(LITECROP_MIN_IMAGE_SIZE, Math.round(nextH * ratio))
        }
        state.imgHeight.value = nextH
        scheduleSizeEstimate()
    }

    const setImageScalePercent = (percent: number) => {
        if (!state.hasImage.value || state.naturalWidth.value <= 0) return
        const factor = Math.max(0.05, percent / 100)
        const centerX = state.imgX.value + state.imgWidth.value / 2
        const centerY = state.imgY.value + state.imgHeight.value / 2

        const nextW = Math.max(LITECROP_MIN_IMAGE_SIZE, Math.round(state.naturalWidth.value * factor))
        const nextH = Math.max(LITECROP_MIN_IMAGE_SIZE, Math.round(state.naturalHeight.value * factor))

        state.imgWidth.value = nextW
        state.imgHeight.value = nextH
        state.imgX.value = Math.round(centerX - nextW / 2)
        state.imgY.value = Math.round(centerY - nextH / 2)
        scheduleSizeEstimate()
    }

    const resetImageScaleToNative = () => {
        if (!state.hasImage.value) return
        const centerX = state.imgX.value + state.imgWidth.value / 2
        const centerY = state.imgY.value + state.imgHeight.value / 2

        state.imgWidth.value = state.naturalWidth.value
        state.imgHeight.value = state.naturalHeight.value
        state.imgX.value = Math.round(centerX - state.imgWidth.value / 2)
        state.imgY.value = Math.round(centerY - state.imgHeight.value / 2)
        scheduleSizeEstimate()
        showToast(t('litecrop.toast.sizeRestored'))
    }

    const setCropMode = (active: boolean) => {
        if (active && !state.hasImage.value) return
        state.cropMode.value = active
        state.cropRect.value = null
    }

    const setCropRatio = (key: LitecropCropRatioKey) => {
        state.cropRatioKey.value = key
        if (state.cropMode.value && state.hasImage.value) {
            const ratioValue = LITECROP_CROP_RATIOS.find(item => item.key === key)?.value ?? null
            state.cropRect.value = fitCropRectToRatio(
                state.visibleBounds.value,
                ratioValue,
                state.cropRect.value
            )
        }
    }

    const applyCrop = async () => {
        if (!import.meta.client || !activeAsset.value || !state.cropMode.value) return
        const rect = state.cropRect.value
        if (!rect || rect.w < 2 || rect.h < 2) {
            showToast(t('litecrop.toast.cropSelectFirst'), 'error')
            return
        }

        const source = calculateLitecropSourceRect(
            rect,
            state.imgX.value,
            state.imgY.value,
            state.imgWidth.value,
            state.imgHeight.value,
            state.naturalWidth.value,
            state.naturalHeight.value
        )

        if (!source) {
            showToast(t('litecrop.toast.cropOutside'), 'error')
            return
        }

        let nextUrl = ''
        try {
            const blob = await createLitecropCroppedBlob(
                activeAsset.value.element,
                source.srcX,
                source.srcY,
                source.srcW,
                source.srcH
            )
            nextUrl = URL.createObjectURL(blob)
            const element = await loadLitecropImage(nextUrl)
            const prevUrl = activeAsset.value.objectUrl

            activeAsset.value = {
                element,
                objectUrl: nextUrl,
                naturalWidth: source.srcW,
                naturalHeight: source.srcH,
                fileName: state.fileName.value,
                mimeType: 'image/png'
            }
            revokeIfUnused(prevUrl)

            state.naturalWidth.value = source.srcW
            state.naturalHeight.value = source.srcH

            if (state.matchImageSize.value) {
                state.canvasWidth.value = source.srcW
                state.canvasHeight.value = source.srcH
                state.imgWidth.value = source.srcW
                state.imgHeight.value = source.srcH
                state.imgX.value = 0
                state.imgY.value = 0
            } else {
                state.imgWidth.value = source.interW
                state.imgHeight.value = source.interH
                state.imgX.value = Math.round(source.interLeft)
                state.imgY.value = Math.round(source.interTop)
            }

            state.isModified.value = true
            setCropMode(false)
            pushHistorySnapshot(blob)
            scheduleSizeEstimate(true)
            showToast(
                t('litecrop.toast.cropped', { width: source.srcW, height: source.srcH }),
                'success'
            )
        } catch {
            if (nextUrl) URL.revokeObjectURL(nextUrl)
            showToast(t('litecrop.toast.loadError'), 'error')
        }
    }

    const transformImage = async (mode: LitecropTransformMode) => {
        if (!import.meta.client || !activeAsset.value) return
        const isRotation = mode === 'rotate-cw' || mode === 'rotate-ccw'
        let nextUrl = ''

        try {
            const { blob, width, height } = await createLitecropTransformedBlob(
                activeAsset.value.element,
                mode
            )
            nextUrl = URL.createObjectURL(blob)
            const element = await loadLitecropImage(nextUrl)
            const prevUrl = activeAsset.value.objectUrl

            activeAsset.value = {
                element,
                objectUrl: nextUrl,
                naturalWidth: width,
                naturalHeight: height,
                fileName: state.fileName.value,
                mimeType: 'image/png'
            }
            revokeIfUnused(prevUrl)

            state.naturalWidth.value = width
            state.naturalHeight.value = height

            if (isRotation) {
                if (state.matchImageSize.value) {
                    state.canvasWidth.value = width
                    state.canvasHeight.value = height
                    state.imgWidth.value = width
                    state.imgHeight.value = height
                    state.imgX.value = 0
                    state.imgY.value = 0
                } else {
                    const centerX = state.imgX.value + state.imgWidth.value / 2
                    const centerY = state.imgY.value + state.imgHeight.value / 2
                    const nextW = state.imgHeight.value
                    const nextH = state.imgWidth.value
                    state.imgWidth.value = nextW
                    state.imgHeight.value = nextH
                    state.imgX.value = Math.round(centerX - nextW / 2)
                    state.imgY.value = Math.round(centerY - nextH / 2)
                }
            }

            state.cropRect.value = null
            state.isModified.value = true
            pushHistorySnapshot(blob)
            scheduleSizeEstimate(true)

            if (isRotation) {
                showToast(t('litecrop.toast.rotated', { width, height }))
            } else {
                showToast(t('litecrop.toast.flipped'))
            }
        } catch {
            if (nextUrl) URL.revokeObjectURL(nextUrl)
            showToast(t('litecrop.toast.loadError'), 'error')
        }
    }

    const restoreSnapshot = async (index: number, toastKey: string) => {
        if (!import.meta.client) return
        const snapshot = historySnapshots[index]
        if (!snapshot) return

        const nextUrl = URL.createObjectURL(snapshot.blob)
        try {
            const element = await loadLitecropImage(nextUrl)
            const prevUrl = activeAsset.value?.objectUrl

            activeAsset.value = {
                element,
                objectUrl: nextUrl,
                naturalWidth: snapshot.naturalWidth,
                naturalHeight: snapshot.naturalHeight,
                fileName: state.fileName.value,
                mimeType: snapshot.blob.type || 'image/png'
            }
            revokeIfUnused(prevUrl)

            state.naturalWidth.value = snapshot.naturalWidth
            state.naturalHeight.value = snapshot.naturalHeight
            state.canvasWidth.value = snapshot.canvasWidth
            state.canvasHeight.value = snapshot.canvasHeight
            state.imgX.value = snapshot.imgX
            state.imgY.value = snapshot.imgY
            state.imgWidth.value = snapshot.imgWidth
            state.imgHeight.value = snapshot.imgHeight
            state.isModified.value = snapshot.isModified
            state.historyIndex.value = index
            setCropMode(false)
            scheduleSizeEstimate(true)
            showToast(t(toastKey))
        } catch {
            URL.revokeObjectURL(nextUrl)
            showToast(t('litecrop.toast.loadError'), 'error')
        }
    }

    const undo = () => {
        if (!state.canUndo.value) return
        restoreSnapshot(state.historyIndex.value - 1, 'litecrop.toast.undone')
    }

    const redo = () => {
        if (!state.canRedo.value) return
        restoreSnapshot(state.historyIndex.value + 1, 'litecrop.toast.redone')
    }

    const restoreOriginal = () => {
        if (!import.meta.client || !originalAsset.value || !originalBlob) return
        const prevUrl = activeAsset.value?.objectUrl
        const orig = originalAsset.value

        activeAsset.value = orig
        revokeIfUnused(prevUrl)

        state.naturalWidth.value = orig.naturalWidth
        state.naturalHeight.value = orig.naturalHeight
        state.imgWidth.value = orig.naturalWidth
        state.imgHeight.value = orig.naturalHeight

        if (state.matchImageSize.value) {
            state.canvasWidth.value = orig.naturalWidth
            state.canvasHeight.value = orig.naturalHeight
            state.imgX.value = 0
            state.imgY.value = 0
        } else {
            state.imgX.value = Math.round((state.canvasWidth.value - orig.naturalWidth) / 2)
            state.imgY.value = Math.round((state.canvasHeight.value - orig.naturalHeight) / 2)
        }

        state.isModified.value = false
        setCropMode(false)
        pushHistorySnapshot(originalBlob)
        scheduleSizeEstimate(true)
        showToast(t('litecrop.toast.originalRestored'))
    }

    const clearImage = () => {
        if (import.meta.client) {
            const urlsToRevoke = new Set<string>()
            if (activeAsset.value?.objectUrl) urlsToRevoke.add(activeAsset.value.objectUrl)
            if (originalAsset.value?.objectUrl) urlsToRevoke.add(originalAsset.value.objectUrl)
            urlsToRevoke.forEach(url => URL.revokeObjectURL(url))
        }

        if (estimateTimer) {
            clearTimeout(estimateTimer)
            estimateTimer = null
        }

        activeAsset.value = null
        originalAsset.value = null
        originalBlob = null
        historySnapshots = []

        state.hasImage.value = false
        state.isModified.value = false
        state.fileName.value = ''
        state.naturalWidth.value = 0
        state.naturalHeight.value = 0
        state.imgX.value = 0
        state.imgY.value = 0
        state.imgWidth.value = 0
        state.imgHeight.value = 0
        state.cropMode.value = false
        state.cropRect.value = null
        state.cropRatioKey.value = 'free'
        state.zoomMultiplier.value = 1
        state.estimatedBytes.value = null
        state.historyIndex.value = -1
        state.historyLength.value = 0
    }

    const exportImage = async () => {
        if (!import.meta.client || !activeAsset.value || state.isExporting.value) return
        state.isExporting.value = true

        try {
            const blob = await exportLitecropBlob(
                {
                    canvasWidth: state.canvasWidth.value,
                    canvasHeight: state.canvasHeight.value,
                    bgType: state.bgType.value,
                    bgColor: state.bgColor.value,
                    image: activeAsset.value.element,
                    imgX: state.imgX.value,
                    imgY: state.imgY.value,
                    imgWidth: state.imgWidth.value,
                    imgHeight: state.imgHeight.value
                },
                state.exportFormat.value,
                state.exportQuality.value
            )

            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = buildLitecropFilename(
                state.fileName.value,
                state.canvasWidth.value,
                state.canvasHeight.value,
                state.exportFormat.value
            )
            link.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)

            state.estimatedBytes.value = blob.size
            showToast(
                t('litecrop.toast.exported', {
                    format: state.activeExportFormatMeta.value.label,
                    size: formatLitecropBytes(blob.size)
                }),
                'success'
            )
        } catch {
            showToast(t('litecrop.toast.loadError'), 'error')
        } finally {
            state.isExporting.value = false
        }
    }

    const copyImageToClipboard = async () => {
        if (!import.meta.client || !activeAsset.value) return

        if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
            showToast(t('litecrop.toast.copyError'), 'error')
            return
        }

        try {
            const pngBlob = await exportLitecropBlob(
                {
                    canvasWidth: state.canvasWidth.value,
                    canvasHeight: state.canvasHeight.value,
                    bgType: state.bgType.value,
                    bgColor: state.bgColor.value,
                    image: activeAsset.value.element,
                    imgX: state.imgX.value,
                    imgY: state.imgY.value,
                    imgWidth: state.imgWidth.value,
                    imgHeight: state.imgHeight.value
                },
                'image/png',
                100
            )

            await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': pngBlob })
            ])

            if (copiedTimer) clearTimeout(copiedTimer)
            state.copiedImage.value = true
            copiedTimer = setTimeout(() => {
                state.copiedImage.value = false
                copiedTimer = null
            }, 2000)

            showToast(t('litecrop.toast.copied'), 'success')
        } catch {
            showToast(t('litecrop.toast.copyError'), 'error')
        }
    }

    return {
        activeAsset,
        originalAsset,
        loadFile,
        applyCanvasDimensions,
        setMatchImageSize,
        applyCanvasPreset,
        swapCanvasDimensions,
        alignImage,
        fitImage,
        setImageWidth,
        setImageHeight,
        setImageScalePercent,
        resetImageScaleToNative,
        setCropMode,
        setCropRatio,
        applyCrop,
        transformImage,
        undo,
        redo,
        restoreOriginal,
        clearImage,
        exportImage,
        copyImageToClipboard,
        scheduleSizeEstimate
    }
}