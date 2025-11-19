import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import dbConnect from '@/lib/mongodb'
import BlogPost from '@/models/BlogPost'
import { authOptions } from '@/lib/auth'
import { withCors } from '@/lib/cors'

// GET /api/blog - Get all blog posts with optional filtering
async function getBlogPosts(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const published = searchParams.get('published')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search')

    // Build query
    const query: any = {}
    
    if (category) {
      query.category = category
    }
    
    if (published === 'true') {
      query.isPublished = true
    } else if (published === 'false') {
      query.isPublished = false
    }

    if (search) {
      query.$text = { $search: search }
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Execute query
    const posts = await BlogPost.find(query)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    const total = await BlogPost.countDocuments(query)

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('GET /api/blog error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch blog posts' },
      { status: 500 }
    )
  }
}

// POST /api/blog - Create a new blog post
async function createBlogPost(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'admin' && session.user.role !== 'editor')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['id', 'title', 'excerpt', 'content', 'author', 'category', 'featuredImage']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Check if post with same ID or slug already exists
    const existingPost = await BlogPost.findOne({
      $or: [
        { id: body.id },
        { slug: body.slug }
      ]
    })
    
    if (existingPost) {
      return NextResponse.json(
        { error: 'Blog post with this ID or slug already exists' },
        { status: 409 }
      )
    }

    // Set default values
    const currentDate = new Date().toISOString().split('T')[0]
    body.publishedAt = body.publishedAt || currentDate
    body.updatedAt = currentDate
    body.tags = body.tags || []
    body.readTime = body.readTime || Math.ceil(body.content.split(' ').length / 200)

    const post = new BlogPost(body)
    await post.save()

    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    console.error('POST /api/blog error:', error)
    return NextResponse.json(
      { error: 'Failed to create blog post' },
      { status: 500 }
    )
  }
}

// Export CORS-wrapped functions
export const GET = withCors(getBlogPosts)
export const POST = withCors(createBlogPost)
export const OPTIONS = withCors(async () => new NextResponse(null, { status: 200 }))
