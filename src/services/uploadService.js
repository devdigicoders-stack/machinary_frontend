import api from './api'

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.readAsDataURL(file)
  })

/**
 * Downscale large raster images (> 600 KB) so Base64 strings stay fast and compact in MongoDB.
 */
const optimizeRasterImageFile = (file, maxDimension = 1280, quality = 0.82) =>
  new Promise((resolve) => {
    const isRaster =
      file &&
      file.type &&
      ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())
    if (!isRaster || file.size <= 600 * 1024) {
      resolve(file)
      return
    }

    const img = new Image()
    const objectUrl = URL.createObjectURL(file)
    img.onload = () => {
      try {
        let { width, height } = img
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl)
            if (!blob) {
              resolve(file)
              return
            }
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
            resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }))
          },
          'image/jpeg',
          quality
        )
      } catch {
        URL.revokeObjectURL(objectUrl)
        resolve(file)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }
    img.src = objectUrl
  })

export const uploadService = {
  // Upload single image and store as Base64 Data URL
  uploadImage: async (file, folder = 'general') => {
    const preparedFile = await optimizeRasterImageFile(file)
    try {
      const formData = new FormData()
      formData.append('file', preparedFile)
      const response = await api.post(`/upload/${folder}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      if (response.data?.success && response.data?.data?.url) {
        return response.data
      }
    } catch (err) {
      console.warn('Server upload fallback to direct Base64 conversion:', err?.message)
    }

    // Direct Base64 fallback so image still saves & renders reliably
    const dataUrl = await readFileAsDataUrl(preparedFile)
    return {
      success: true,
      message: 'Image converted to Base64 successfully',
      data: {
        filename: preparedFile.name,
        relativePath: dataUrl,
        url: dataUrl,
        fullUrl: dataUrl,
        base64: dataUrl,
        size: preparedFile.size,
        mimetype: preparedFile.type || 'image/jpeg',
        folder,
      },
    }
  },
}
