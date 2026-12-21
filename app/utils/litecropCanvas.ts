import type {
    LitecropBgType,
    LitecropExportFormat,
    LitecropTransformMode
} from '../types/litecrop'
import {
    getLitecropFormatMeta,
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

const createCanvasWithContext = (width: number, height: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas context unavailable')

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    return { canvas, ctx }
}

export const renderLitecropCanvas = (
    canvas: HTMLCanvasElement,
    options: LitecropRenderOptions
): void => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, options.canvasWidth, options.canvasHeight)

    const bgFill = options.bgType === 'color' ? options.bgColor : options.fallbackBgColor
    if (bgFill) {
        ctx.fillStyle = bgFill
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
    const { canvas, ctx } = createCanvasWithContext(srcW, srcH)
    ctx.drawImage(image, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH)
    return canvasToLitecropBlob(canvas, 'image/png')
}

export const createLitecropTransformedBlob = async (
    image: HTMLImageElement,
    mode: LitecropTransformMode
): Promise<{ blob: Blob; width: number; height: number }> => {
    const isRotation = mode === 'rotate-cw' || mode === 'rotate-ccw'
    const outW = isRotation ? image.naturalHeight : image.naturalWidth
    const outH = isRotation ? image.naturalWidth : image.naturalHeight
    const { canvas, ctx } = createCanvasWithContext(outW, outH)

    ctx.translate(outW / 2, outH / 2)
    if (mode === 'rotate-cw') ctx.rotate(Math.PI / 2)
    if (mode === 'rotate-ccw') ctx.rotate(-Math.PI / 2)
    if (mode === 'flip-h') ctx.scale(-1, 1)
    if (mode === 'flip-v') ctx.scale(1, -1)

    ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)

    const blob = await canvasToLitecropBlob(canvas, 'image/png')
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

    const formatMeta = getLitecropFormatMeta(format)
    renderLitecropCanvas(exportCanvas, {
        ...options,
        fallbackBgColor: formatMeta.supportsTransparency ? undefined : LITECROP_JPEG_FALLBACK_BG
    })

    return canvasToLitecropBlob(
        exportCanvas,
        format,
        formatMeta.supportsQuality ? qualityPercent : undefined
    )
}

export const buildLitecropFilename = (
    originalName: string,
    width: number,
    height: number,
    format: LitecropExportFormat
): string => {
    const ext = getLitecropFormatMeta(format).ext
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