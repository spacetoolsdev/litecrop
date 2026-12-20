import type { LitecropToastState, LitecropToastType } from '../types/litecrop'

let toastTimer: ReturnType<typeof setTimeout> | null = null

export const useLitecropToast = () => {
    const toast = useState<LitecropToastState>('litecrop-toast', () => ({
        visible: false,
        message: '',
        type: 'info'
    }))

    const hideToast = () => {
        if (toastTimer) {
            clearTimeout(toastTimer)
            toastTimer = null
        }
        toast.value.visible = false
    }

    const showToast = (
        message: string,
        type: LitecropToastType = 'info',
        duration = 2600
    ) => {
        if (!import.meta.client) return
        if (toastTimer) clearTimeout(toastTimer)

        toast.value = {
            visible: true,
            message,
            type
        }

        toastTimer = setTimeout(() => {
            toast.value.visible = false
            toastTimer = null
        }, duration)
    }

    return {
        toast,
        showToast,
        hideToast
    }
}