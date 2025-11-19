import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export interface CloudinaryUploadResult {
  public_id: string
  secure_url: string
  width: number
  height: number
  format: string
  resource_type: string
  created_at: string
  bytes: number
}

export const uploadImage = async (
  file: string | Buffer,
  options: {
    folder?: string
    public_id?: string
    transformation?: any
  } = {}
): Promise<CloudinaryUploadResult> => {
  try {
    // Convert buffer to base64 data URL for Cloudinary
    let uploadData: string

    if (Buffer.isBuffer(file)) {
      uploadData = `data:image/jpeg;base64,${file.toString('base64')}`
    } else {
      uploadData = file
    }

    const result = await cloudinary.uploader.upload(uploadData, {
      folder: options.folder || 'dreamy-duffel',
      public_id: options.public_id,
      transformation: options.transformation,
      resource_type: 'auto',
    })

    return result as CloudinaryUploadResult
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    console.error('Error details:', JSON.stringify(error, null, 2))
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new Error(`Failed to upload image to Cloudinary: ${errorMessage}`)
  }
}

export const deleteImage = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error('Cloudinary delete error:', error)
    throw new Error('Failed to delete image from Cloudinary')
  }
}

export const getImageUrl = (
  publicId: string,
  transformation?: any
): string => {
  return cloudinary.url(publicId, {
    transformation,
    secure: true,
  })
}

export default cloudinary
