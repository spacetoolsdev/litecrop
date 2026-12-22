export type LitecropBgType = 'transparent' | 'color'

export type LitecropExportFormat = 'image/png' | 'image/webp' | 'image/jpeg'

export type LitecropAlignType =
    | 'left'
    | 'center-h'
    | 'right'
    | 'top'
    | 'center-v'
    | 'bottom'
    | 'center-both'

export type LitecropResizeHandle = 'nw' | 'ne' | 'sw' | 'se'

export type LitecropCropHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

export type LitecropCropRatioKey = 'free' | '1:1' | '4:5' | '16:9' | '9:16' | '4:3' | '3:2'

export type LitecropFitMode = 'contain' | 'cover'

export type LitecropTransformMode = 'rotate-cw' | 'rotate-ccw' | 'flip-h' | 'flip-v'

export interface LitecropRect {
    x: number
    y: number
    w: number
    h: number
}

export interface LitecropBounds {
    left: number
    top: number
    right: number
    bottom: number
    width: number
    height: number
}

export interface LitecropPoint {
    x: number
    y: number
}

export interface LitecropImageAsset {
    element: HTMLImageElement
    objectUrl: string
    naturalWidth: number
    naturalHeight: number
    fileName: string
}

export interface LitecropCanvasPreset {
    id: string
    labelKey: string
    ratioLabel: string
    width: number
    height: number
}

export interface LitecropCropRatioOption {
    key: LitecropCropRatioKey
    labelKey?: string
    value: number | null
}

export interface LitecropExportFormatOption {
    value: LitecropExportFormat
    label: string
    ext: string
    supportsTransparency: boolean
    supportsQuality: boolean
}

export interface LitecropHistorySnapshot {
    blob: Blob
    naturalWidth: number
    naturalHeight: number
    canvasWidth: number
    canvasHeight: number
    imgX: number
    imgY: number
    imgWidth: number
    imgHeight: number
    isModified: boolean
}

export type LitecropToastType = 'info' | 'success' | 'error'

export interface LitecropToastState {
    visible: boolean
    message: string
    type: LitecropToastType
}

export type LitecropView = 'start' | 'editor'

export type LitecropSidebarTab = 'canvas' | 'edit' | 'export'

export interface LitecropCustomPreset {
    id: string
    name: string
    width: number
    height: number
}