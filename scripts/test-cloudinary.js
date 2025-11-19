const { v2: cloudinary } = require('cloudinary')
require('dotenv').config({ path: '.env.local' })

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

async function testCloudinary() {
  try {
    console.log('🔍 Testing Cloudinary configuration...')
    console.log('☁️ Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME)
    console.log('🔑 API Key:', process.env.CLOUDINARY_API_KEY ? 'Set' : 'Not set')
    console.log('🔐 API Secret:', process.env.CLOUDINARY_API_SECRET ? 'Set' : 'Not set')

    // Test with a simple base64 image (1x1 pixel transparent PNG)
    const testImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChAI9jU77zgAAAABJRU5ErkJggg=='
    
    console.log('\n📤 Testing image upload...')
    const result = await cloudinary.uploader.upload(testImage, {
      folder: 'dreamy-duffel/test',
      public_id: 'test-image-' + Date.now(),
    })

    console.log('✅ Upload successful!')
    console.log('🔗 URL:', result.secure_url)
    console.log('📁 Public ID:', result.public_id)
    console.log('📏 Dimensions:', result.width + 'x' + result.height)

    // Clean up test image
    console.log('\n🗑️ Cleaning up test image...')
    await cloudinary.uploader.destroy(result.public_id)
    console.log('✅ Test image deleted')

    console.log('\n🎉 Cloudinary is working correctly!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Cloudinary test failed:', error.message)
    console.error('📋 Full error:', error)
    process.exit(1)
  }
}

testCloudinary()
