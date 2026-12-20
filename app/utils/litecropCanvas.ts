import type {
    LitecropBgType,
    LitecropExportFormat,
    LitecropTransformMode
} from '../types/litecrop'
import {
    LITECROP_EXPORT_FORMATS,
    LITECROP_JPEG_FALLBACK_BG
} from './litecropConstants'

export interface LitecropRenderOptions {
    canvasWidth: number
    canvasHeight: number
    bgType: LitecropBgType
    bgColor: string
    image: HTMLImageElement | null
    imgX: number
    imgY: number
    imgWidth: number
    imgHeight: number
    fallbackBgColor?: string
}

export const loadLitecropImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = () => reject(new Error('Failed to load image'))
        img.src = url
    })
}

export const canvasToLitecropBlob = (
    canvas: HTMLCanvasElement,
    mimeType: string = 'image/png',
    qualityPercent?: number
): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const normalizedQuality = qualityPercent !== undefined
            ? Math.max(0.1, Math.min(1, qualityPercent / 100))
            : undefined

        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('Failed to create image blob'))
                    return
                }
                resolve(blob)
            },
            mimeType,
            normalizedQuality
        )
    })
}

export const renderLitecropCanvas = (
    canvas: HTMLCanvasElement,
    options: LitecropRenderOptions
): void => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, options.canvasWidth, options.canvasHeight)

    if (options.bgType === 'color') {
        ctx.fillStyle = options.bgColor
        ctx.fillRect(0, 0, options.canvasWidth, options.canvasHeight)
    } else if (options.fallbackBgColor) {
        ctx.fillStyle = options.fallbackBgColor
        ctx.fillRect(0, 0, options.canvasWidth, options.canvasHeight)
    }

    if (options.image) {
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(
            options.image,
            Math.round(options.imgX),
            Math.round(options.imgY),
            Math.round(options.imgWidth),
            Math.round(options.imgHeight)
        )
    }
}

export const createLitecropCroppedBlob = async (
    image: HTMLImageElement,
    srcX: number,
    srcY: number,
    srcW: number,
    srcH: number
): Promise<Blob> => {
    const cropCanvas = document.createElement('canvas')
    cropCanvas.width = srcW
    cropCanvas.height = srcH

    const ctx = cropCanvas.getContext('2d')
    if (!ctx) throw new Error('Canvas context unavailable')

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH)

    return canvasToLitecropBlob(cropCanvas, 'image/png')
}

export const createLitecropTransformedBlob = async (
    image: HTMLImageElement,
    mode: LitecropTransformMode
): Promise<{ blob: Blob; width: number; height: number }> => {
    const isRotation = mode === 'rotate-cw' || mode === 'rotate-ccw'
    const outW = isRotation ? image.naturalHeight : image.naturalWidth
    const outH = isRotation ? image.naturalWidth : image.naturalHeight

    const offscreen = document.createElement('canvas')
    offscreen.width = outW
    offscreen.height = outH

    const ctx = offscreen.getContext('2d')
    if (!ctx) throw new Error('Canvas context unavailable')

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.translate(outW / 2, outH / 2)

    if (mode === 'rotate-cw') ctx.rotate(Math.PI / 2)
    if (mode === 'rotate-ccw') ctx.rotate(-Math.PI / 2)
    if (mode === 'flip-h') ctx.scale(-1, 1)
    if (mode === 'flip-v') ctx.scale(1, -1)

    ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)

    const blob = await canvasToLitecropBlob(offscreen, 'image/png')
    return { blob, width: outW, height: outH }
}

export const exportLitecropBlob = async (
    options: Omit<LitecropRenderOptions, 'fallbackBgColor'>,
    format: LitecropExportFormat,
    qualityPercent: number
): Promise<Blob> => {
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = options.canvasWidth
    exportCanvas.height = options.canvasHeight

    const formatMeta = LITECROP_EXPORT_FORMATS.find(f => f.value === format)
    const needsFallback = formatMeta ? !formatMeta.supportsTransparency : false

    renderLitecropCanvas(exportCanvas, {
        ...options,
        fallbackBgColor: needsFallback ? LITECROP_JPEG_FALLBACK_BG : undefined
    })

    return canvasToLitecropBlob(
        exportCanvas,
        format,
        formatMeta?.supportsQuality ? qualityPercent : undefined
    )
}

export const buildLitecropFilename = (
    originalName: string,
    width: number,
    height: number,
    format: LitecropExportFormat
): string => {
    const formatMeta = LITECROP_EXPORT_FORMATS.find(f => f.value === format)
    const ext = formatMeta?.ext ?? 'png'
    const base = originalName
        .replace(/\.[^/.]+$/, '')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')

    const prefix = base || 'litecrop'
    return `${prefix}-${width}x${height}.${ext}`
}

export const formatLitecropBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}