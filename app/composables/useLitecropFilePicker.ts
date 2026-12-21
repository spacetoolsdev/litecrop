export const useLitecropFilePicker = (inputRef: Ref<HTMLInputElement | null>) => {
    const { loadFile } = useLitecropImage()

    const openFilePicker = () => {
        inputRef.value?.click()
    }

    const onFileChange = (event: Event) => {
        const target = event.target as HTMLInputElement
        const file = target.files?.[0]
        if (file) loadFile(file, 'load')
        target.value = ''
    }

    return {
        openFilePicker,
        onFileChange
    }
}