import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'
import BlogPost from '@/models/BlogPost'

// GET /api/export - Export data for static website consumption
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'products', 'blog', or 'all'

    let data: any = {}

    if (type === 'products' || type === 'all') {
      // Export all products
      const products = await Product.find({}).lean()
      
      // Transform to match static website format
      data.products = products.map(product => ({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        description: product.description,
        features: product.features,
        images: product.images,
        isCustomizable: product.isCustomizable,
        inStock: product.inStock,
        isFeatured: product.isFeatured || false
      }))

      // Helper functions for static website
      data.getFeaturedProducts = () => data.products.filter((p: any) => p.isFeatured)
      data.getProductsByCategory = (category: string) => {
        if (category === 'all') return data.products
        return data.products.filter((p: any) => p.category === category)
      }
      data.getProductById = (id: string) => data.products.find((p: any) => p.id === id)
    }

    if (type === 'blog' || type === 'all') {
      // Export published blog posts only
      const blogPosts = await BlogPost.find({ isPublished: true }).lean()
      
      // Transform to match static website format
      data.blogPosts = blogPosts.map(post => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        author: post.author,
        publishedAt: post.publishedAt,
        updatedAt: post.updatedAt,
        category: post.category,
        tags: post.tags,
        featuredImage: post.featuredImage,
        readTime: post.readTime,
        isPublished: post.isPublished
      }))

      // Helper functions for static website
      data.getBlogPosts = () => data.blogPosts.filter((p: any) => p.isPublished)
      data.getBlogPostBySlug = (slug: string) => data.blogPosts.find((p: any) => p.slug === slug && p.isPublished)
      data.getBlogPostsByCategory = (category: string) => data.blogPosts.filter((p: any) => p.category === category && p.isPublished)
      data.getBlogCategories = () => [...new Set(data.blogPosts.map((p: any) => p.category))]
    }

    // Add metadata
    data._metadata = {
      exportedAt: new Date().toISOString(),
      type: type || 'all',
      version: '1.0.0'
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('GET /api/export error:', error)
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    )
  }
}
