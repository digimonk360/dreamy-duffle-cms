import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import dbConnect from '@/lib/mongodb'
import BlogPost from '@/models/BlogPost'
import { authOptions } from '@/lib/auth'
import { withCors } from '@/lib/cors'

// GET /api/blog/[id] - Get a single blog post
async function getBlogPost(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()
    const { id } = await params

    const post = await BlogPost.findOne({
      $or: [
        { id },
        { slug: id }
      ]
    }).lean()

    if (!post) {
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(post)
  } catch (error) {
    console.error('GET /api/blog/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch blog post' },
      { status: 500 }
    )
  }
}

// PUT /api/blog/[id] - Update a blog post
async function updateBlogPost(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user.role !== 'admin' && session.user.role !== 'editor')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()
    const { id } = await params

    const body = await request.json()

    // Update the updatedAt field
    body.updatedAt = new Date().toISOString().split('T')[0]

    // Recalculate read time if content changed
    if (body.content) {
      body.readTime = Math.ceil(body.content.split(' ').length / 200)
    }

    const post = await BlogPost.findOneAndUpdate(
      { id },
      body,
      { new: true, runValidators: true }
    )

    if (!post) {
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(post)
  } catch (error) {
    console.error('PUT /api/blog/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to update blog post' },
      { status: 500 }
    )
  }
}

// DELETE /api/blog/[id] - Delete a blog post
async function deleteBlogPost(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()
    const { id } = await params

    const post = await BlogPost.findOneAndDelete({ id })

    if (!post) {
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ message: 'Blog post deleted successfully' })
  } catch (error) {
    console.error('DELETE /api/blog/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to delete blog post' },
      { status: 500 }
    )
  }
}

// Export CORS-wrapped functions
export const GET = withCors(getBlogPost)
export const PUT = withCors(updateBlogPost)
export const DELETE = withCors(deleteBlogPost)
export const OPTIONS = withCors(async () => new NextResponse(null, { status: 200 }))
