const mongoose = require('mongoose')
require('dotenv').config({ path: '.env.local' })

async function cleanupDatabase() {
  try {
    console.log('🔍 Starting database cleanup...')
    console.log('📡 Connecting to MongoDB:', process.env.MONGODB_URI)
    
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const db = mongoose.connection.db

    // Check and clean products collection
    console.log('\n📦 Checking products collection...')
    const productsCollection = db.collection('products')
    
    // Find products with null or undefined slug
    const productsWithNullSlug = await productsCollection.find({
      $or: [
        { slug: null },
        { slug: { $exists: false } }
      ]
    }).toArray()

    console.log(`Found ${productsWithNullSlug.length} products with null/missing slug`)

    if (productsWithNullSlug.length > 0) {
      console.log('🗑️ Removing products with null slugs...')
      const deleteResult = await productsCollection.deleteMany({
        $or: [
          { slug: null },
          { slug: { $exists: false } }
        ]
      })
      console.log(`✅ Deleted ${deleteResult.deletedCount} products with null slugs`)
    }

    // Check and clean blog posts collection
    console.log('\n📝 Checking blog posts collection...')
    const blogCollection = db.collection('blogposts')
    
    const postsWithNullSlug = await blogCollection.find({
      $or: [
        { slug: null },
        { slug: { $exists: false } }
      ]
    }).toArray()

    console.log(`Found ${postsWithNullSlug.length} blog posts with null/missing slug`)

    if (postsWithNullSlug.length > 0) {
      console.log('🗑️ Removing blog posts with null slugs...')
      const deleteResult = await blogCollection.deleteMany({
        $or: [
          { slug: null },
          { slug: { $exists: false } }
        ]
      })
      console.log(`✅ Deleted ${deleteResult.deletedCount} blog posts with null slugs`)
    }

    // List all indexes to see what's causing the issue
    console.log('\n📋 Checking indexes...')
    
    try {
      const productIndexes = await productsCollection.indexes()
      console.log('Product indexes:', productIndexes.map(idx => idx.name))
      
      // Drop slug index if it exists on products (since our model doesn't use slug)
      const hasSlugIndex = productIndexes.some(idx => idx.name.includes('slug'))
      if (hasSlugIndex) {
        console.log('🗑️ Dropping slug index from products collection...')
        await productsCollection.dropIndex('slug_1')
        console.log('✅ Slug index dropped from products')
      }
    } catch (error) {
      console.log('ℹ️ No problematic indexes found on products')
    }

    try {
      const blogIndexes = await blogCollection.indexes()
      console.log('Blog indexes:', blogIndexes.map(idx => idx.name))
    } catch (error) {
      console.log('ℹ️ Blog collection indexes check completed')
    }

    // Show remaining data
    console.log('\n📊 Current database state:')
    const productCount = await productsCollection.countDocuments()
    const blogCount = await blogCollection.countDocuments()
    const userCount = await db.collection('users').countDocuments()
    
    console.log(`Products: ${productCount}`)
    console.log(`Blog posts: ${blogCount}`)
    console.log(`Users: ${userCount}`)

    console.log('\n🎉 Database cleanup completed!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Cleanup failed:', error)
    process.exit(1)
  }
}

cleanupDatabase()
