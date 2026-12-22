import type {
    LitecropAlignType,
    LitecropBounds,
    LitecropCropHandle,
    LitecropFitMode,
    LitecropPoint,
    LitecropRect,
    LitecropResizeHandle
} from '../types/litecrop'
import {
    LITECROP_MIN_CROP_SIZE,
    LITECROP_MIN_INTERACTIVE_SIZE
} from './litecropConstants'

export const clampLitecrop = (value: number, min: number, max: number): number => {
    return Math.max(min, Math.min(max, value))
}

export const getLitecropVisibleBounds = (
    canvasWidth: number,
    canvasHeight: number,
    imgX: number,
    imgY: number,
    imgWidth: number,
    imgHeight: number
): LitecropBounds => {
    const left = clampLitecrop(imgX, 0, canvasWidth)
    const top = clampLitecrop(imgY, 0, canvasHeight)
    const right = clampLitecrop(imgX + imgWidth, 0, canvasWidth)
    const bottom = clampLitecrop(imgY + imgHeight, 0, canvasHeight)

    return {
        left,
        top,
        right,
        bottom,
        width: Math.max(0, right - left),
        height: Math.max(0, bottom - top)
    }
}

export const calculateLitecropFitScale = (
    availableWidth: number,
    availableHeight: number,
    canvasWidth: number,
    canvasHeight: number
): number => {
    const safeCanvasW = Math.max(1, canvasWidth)
    const safeCanvasH = Math.max(1, canvasHeight)
    const scaleX = Math.max(1, availableWidth) / safeCanvasW
    const scaleY = Math.max(1, availableHeight) / safeCanvasH
    return Math.min(scaleX, scaleY, 1)
}

export const calculateLitecropAlignedPosition = (
    align: LitecropAlignType,
    canvasWidth: number,
    canvasHeight: number,
    imgX: number,
    imgY: number,
    imgWidth: number,
    imgHeight: number
): LitecropPoint => {
    const centerX = Math.round((canvasWidth - imgWidth) / 2)
    const centerY = Math.round((canvasHeight - imgHeight) / 2)

    switch (align) {
        case 'left':
            return { x: 0, y: imgY }
        case 'center-h':
            return { x: centerX, y: imgY }
        case 'right':
            return { x: Math.round(canvasWidth - imgWidth), y: imgY }
        case 'top':
            return { x: imgX, y: 0 }
        case 'center-v':
            return { x: imgX, y: centerY }
        case 'bottom':
            return { x: imgX, y: Math.round(canvasHeight - imgHeight) }
        case 'center-both':
            return { x: centerX, y: centerY }
    }
}

export const calculateLitecropFitDimensions = (
    mode: LitecropFitMode,
    canvasWidth: number,
    canvasHeight: number,
    naturalWidth: number,
    naturalHeight: number
): LitecropRect => {
    if (naturalWidth <= 0 || naturalHeight <= 0) {
        return { x: 0, y: 0, w: canvasWidth, h: canvasHeight }
    }

    const scaleX = canvasWidth / naturalWidth
    const scaleY = canvasHeight / naturalHeight
    const scale = mode === 'contain' ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY)

    const w = Math.max(1, Math.round(naturalWidth * scale))
    const h = Math.max(1, Math.round(naturalHeight * scale))

    return {
        x: Math.round((canvasWidth - w) / 2),
        y: Math.round((canvasHeight - h) / 2),
        w,
        h
    }
}

export const calculateLitecropSnapCenter = (
    nextX: number,
    nextY: number,
    canvasWidth: number,
    canvasHeight: number,
    imgWidth: number,
    imgHeight: number,
    viewScale: number
): { x: number; y: number; guideV: boolean; guideH: boolean } => {
    const threshold = Math.max(6, Math.round(8 / Math.max(0.1, viewScale)))
    const centerX = Math.round((canvasWidth - imgWidth) / 2)
    const centerY = Math.round((canvasHeight - imgHeight) / 2)

    const guideV = Math.abs(nextX - centerX) <= threshold
    const guideH = Math.abs(nextY - centerY) <= threshold

    return {
        x: guideV ? centerX : nextX,
        y: guideH ? centerY : nextY,
        guideV,
        guideH
    }
}

export const calculateLitecropTransformResize = (
    orig: LitecropRect,
    handle: LitecropResizeHandle,
    dx: number,
    dy: number,
    keepAspect: boolean
): LitecropRect => {
    const aspect = orig.w / Math.max(1, orig.h)
    const rawW = orig.w + (handle.includes('e') ? dx : handle.includes('w') ? -dx : 0)
    const rawH = orig.h + (handle.includes('s') ? dy : handle.includes('n') ? -dy : 0)

    let newW = Math.max(LITECROP_MIN_INTERACTIVE_SIZE, rawW)
    let newH = Math.max(LITECROP_MIN_INTERACTIVE_SIZE, rawH)

    if (keepAspect) {
        if (Math.abs(dx) >= Math.abs(dy)) {
            newH = newW / aspect
            if (newH < LITECROP_MIN_INTERACTIVE_SIZE) {
                newH = LITECROP_MIN_INTERACTIVE_SIZE
                newW = newH * aspect
            }
        } else {
            newW = newH * aspect
            if (newW < LITECROP_MIN_INTERACTIVE_SIZE) {
                newW = LITECROP_MIN_INTERACTIVE_SIZE
                newH = newW / aspect
            }
        }
    }

    const newX = handle.includes('w') ? orig.x + (orig.w - newW) : orig.x
    const newY = handle.includes('n') ? orig.y + (orig.h - newH) : orig.y

    return {
        x: Math.round(newX),
        y: Math.round(newY),
        w: Math.round(newW),
        h: Math.round(newH)
    }
}

const fitSizeToRatio = (
    rawW: number,
    rawH: number,
    maxW: number,
    maxH: number,
    ratio: number,
    preferWidth: boolean,
    minSize: number = LITECROP_MIN_CROP_SIZE
): { w: number; h: number } => {
    const safeMaxW = Math.max(0, maxW)
    const safeMaxH = Math.max(0, maxH)
    let w = 0
    let h = 0

    if (preferWidth) {
        w = clampLitecrop(rawW, Math.min(minSize, safeMaxW), safeMaxW)
        h = w / ratio
    } else {
        h = clampLitecrop(rawH, Math.min(minSize, safeMaxH), safeMaxH)
        w = h * ratio
    }

    if (h > safeMaxH) {
        h = safeMaxH
        w = h * ratio
    }
    if (w > safeMaxW) {
        w = safeMaxW
        h = w / ratio
    }

    return { w, h }
}

export const rectToLitecropStyle = (rect: LitecropRect, scale: number) => ({
    left: `${rect.x * scale}px`,
    top: `${rect.y * scale}px`,
    width: `${rect.w * scale}px`,
    height: `${rect.h * scale}px`
})

export const calculateLitecropCropCreate = (
    startX: number,
    startY: number,
    curX: number,
    curY: number,
    bounds: LitecropBounds,
    ratio: number | null
): LitecropRect => {
    const clampedX = clampLitecrop(curX, bounds.left, bounds.right)
    const clampedY = clampLitecrop(curY, bounds.top, bounds.bottom)

    if (ratio === null) {
        return {
            x: Math.round(Math.min(startX, clampedX)),
            y: Math.round(Math.min(startY, clampedY)),
            w: Math.round(Math.abs(clampedX - startX)),
            h: Math.round(Math.abs(clampedY - startY))
        }
    }

    const dirX = clampedX >= startX ? 1 : -1
    const dirY = clampedY >= startY ? 1 : -1
    const maxW = dirX > 0 ? bounds.right - startX : startX - bounds.left
    const maxH = dirY > 0 ? bounds.bottom - startY : startY - bounds.top
    const absW = Math.abs(clampedX - startX)
    const absH = Math.abs(clampedY - startY)

    const { w, h } = fitSizeToRatio(absW, absH, maxW, maxH, ratio, absW / ratio >= absH, 0)

    return {
        x: Math.round(dirX > 0 ? startX : startX - w),
        y: Math.round(dirY > 0 ? startY : startY - h),
        w: Math.round(w),
        h: Math.round(h)
    }
}

export const calculateLitecropCropResize = (
    orig: LitecropRect,
    handle: LitecropCropHandle,
    dx: number,
    dy: number,
    bounds: LitecropBounds,
    ratio: number | null
): LitecropRect => {
    const minSize = LITECROP_MIN_CROP_SIZE

    if (ratio === null) {
        let left = orig.x
        let top = orig.y
        let right = orig.x + orig.w
        let bottom = orig.y + orig.h

        if (handle.includes('w')) left = clampLitecrop(orig.x + dx, bounds.left, right - minSize)
        if (handle.includes('e')) right = clampLitecrop(orig.x + orig.w + dx, left + minSize, bounds.right)
        if (handle.includes('n')) top = clampLitecrop(orig.y + dy, bounds.top, bottom - minSize)
        if (handle.includes('s')) bottom = clampLitecrop(orig.y + orig.h + dy, top + minSize, bounds.bottom)

        return {
            x: Math.round(left),
            y: Math.round(top),
            w: Math.round(right - left),
            h: Math.round(bottom - top)
        }
    }

    // Com proporção travada, ancora o lado ou canto oposto dentro dos limites da imagem
    if (handle === 'n' || handle === 's') {
        const anchorX = orig.x + orig.w / 2
        const anchorY = handle === 'n' ? orig.y + orig.h : orig.y
        const maxH = handle === 'n' ? anchorY - bounds.top : bounds.bottom - anchorY
        const maxW = Math.min(anchorX - bounds.left, bounds.right - anchorX) * 2
        const targetH = handle === 'n' ? orig.h - dy : orig.h + dy
        const { w, h } = fitSizeToRatio(0, targetH, maxW, maxH, ratio, false, minSize)

        return {
            x: Math.round(clampLitecrop(anchorX - w / 2, bounds.left, bounds.right - w)),
            y: Math.round(handle === 'n' ? anchorY - h : anchorY),
            w: Math.round(w),
            h: Math.round(h)
        }
    }

    if (handle === 'e' || handle === 'w') {
        const anchorX = handle === 'w' ? orig.x + orig.w : orig.x
        const anchorY = orig.y + orig.h / 2
        const maxW = handle === 'w' ? anchorX - bounds.left : bounds.right - anchorX
        const maxH = Math.min(anchorY - bounds.top, bounds.bottom - anchorY) * 2
        const targetW = handle === 'w' ? orig.w - dx : orig.w + dx
        const { w, h } = fitSizeToRatio(targetW, 0, maxW, maxH, ratio, true, minSize)

        return {
            x: Math.round(handle === 'w' ? anchorX - w : anchorX),
            y: Math.round(clampLitecrop(anchorY - h / 2, bounds.top, bounds.bottom - h)),
            w: Math.round(w),
            h: Math.round(h)
        }
    }

    const anchorX = handle.includes('w') ? orig.x + orig.w : orig.x
    const anchorY = handle.includes('n') ? orig.y + orig.h : orig.y
    const maxW = handle.includes('w') ? anchorX - bounds.left : bounds.right - anchorX
    const maxH = handle.includes('n') ? anchorY - bounds.top : bounds.bottom - anchorY
    const rawW = orig.w + (handle.includes('e') ? dx : -dx)
    const rawH = orig.h + (handle.includes('s') ? dy : -dy)
    const { w, h } = fitSizeToRatio(rawW, rawH, maxW, maxH, ratio, Math.abs(dx) / ratio >= Math.abs(dy), minSize)

    return {
        x: Math.round(handle.includes('w') ? anchorX - w : anchorX),
        y: Math.round(handle.includes('n') ? anchorY - h : anchorY),
        w: Math.round(w),
        h: Math.round(h)
    }
}

export const fitCropRectToRatio = (
    bounds: LitecropBounds,
    ratio: number | null,
    currentRect: LitecropRect | null
): LitecropRect | null => {
    if (ratio === null || bounds.width < LITECROP_MIN_CROP_SIZE || bounds.height < LITECROP_MIN_CROP_SIZE) {
        return currentRect
    }

    const baseRect = currentRect ?? {
        x: bounds.left,
        y: bounds.top,
        w: bounds.width,
        h: bounds.height
    }

    const centerX = baseRect.x + baseRect.w / 2
    const centerY = baseRect.y + baseRect.h / 2
    const { w, h } = fitSizeToRatio(baseRect.w, baseRect.h, bounds.width, bounds.height, ratio, true, 0)

    return {
        x: Math.round(clampLitecrop(centerX - w / 2, bounds.left, bounds.right - w)),
        y: Math.round(clampLitecrop(centerY - h / 2, bounds.top, bounds.bottom - h)),
        w: Math.round(w),
        h: Math.round(h)
    }
}

export const getLitecropCropOutputSize = (
    cropRect: LitecropRect,
    imgWidth: number,
    imgHeight: number,
    naturalWidth: number,
    naturalHeight: number
): { width: number; height: number } => {
    const scaleX = naturalWidth / Math.max(1, imgWidth)
    const scaleY = naturalHeight / Math.max(1, imgHeight)

    return {
        width: Math.max(1, Math.round(cropRect.w * scaleX)),
        height: Math.max(1, Math.round(cropRect.h * scaleY))
    }
}

export const calculateLitecropSourceRect = (
    cropRect: LitecropRect,
    imgX: number,
    imgY: number,
    imgWidth: number,
    imgHeight: number,
    naturalWidth: number,
    naturalHeight: number
): {
    srcX: number
    srcY: number
    srcW: number
    srcH: number
    interLeft: number
    interTop: number
    interW: number
    interH: number
} | null => {
    const interLeft = Math.max(cropRect.x, imgX)
    const interTop = Math.max(cropRect.y, imgY)
    const interRight = Math.min(cropRect.x + cropRect.w, imgX + imgWidth)
    const interBottom = Math.min(cropRect.y + cropRect.h, imgY + imgHeight)

    const interW = interRight - interLeft
    const interH = interBottom - interTop

    if (interW < 1 || interH < 1) {
        return null
    }

    const scaleX = naturalWidth / Math.max(1, imgWidth)
    const scaleY = naturalHeight / Math.max(1, imgHeight)

    return {
        srcX: (interLeft - imgX) * scaleX,
        srcY: (interTop - imgY) * scaleY,
        srcW: Math.max(1, Math.round(interW * scaleX)),
        srcH: Math.max(1, Math.round(interH * scaleY)),
        interLeft,
        interTop,
        interW: Math.round(interW),
        interH: Math.round(interH)
    }
}

const greatestCommonDivisor = (a: number, b: number): number => {
    let x = Math.abs(Math.round(a))
    let y = Math.abs(Math.round(b))
    while (y !== 0) {
        const temp = y
        y = x % y
        x = temp
    }
    return x || 1
}

export const getLitecropRatioLabel = (width: number, height: number): string => {
    const safeW = Math.max(1, Math.round(width))
    const safeH = Math.max(1, Math.round(height))
    const divisor = greatestCommonDivisor(safeW, safeH)
    const ratioW = safeW / divisor
    const ratioH = safeH / divisor

    if (ratioW > 32 || ratioH > 32) {
        return `${(safeW / safeH).toFixed(2)}:1`
    }

    return `${ratioW}:${ratioH}`
}

export const getLitecropPreviewBoxStyle = (
    width: number,
    height: number,
    maxW = 56,
    maxH = 40
) => {
    const safeW = Math.max(1, width)
    const safeH = Math.max(1, height)
    const scale = Math.min(maxW / safeW, maxH / safeH)
    return {
        width: `${Math.max(12, Math.round(safeW * scale))}px`,
        height: `${Math.max(12, Math.round(safeH * scale))}px`
    }
}