import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import dbConnect from '@/lib/mongodb'
import Testimonial from '@/models/Testimonial'
import { authOptions } from '@/lib/auth'
import { withCors } from '@/lib/cors'

// GET /api/testimonials/[id] - Get a single testimonial
async function getTestimonial(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()
    
    const { id } = await params
    const testimonial = await Testimonial.findOne({ id }).lean()

    if (!testimonial) {
      return NextResponse.json(
        { error: 'Testimonial not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(testimonial)
  } catch (error) {
    console.error('GET /api/testimonials/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch testimonial' },
      { status: 500 }
    )
  }
}

// PUT /api/testimonials/[id] - Update a testimonial
async function updateTestimonial(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session || !['admin', 'editor'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()
    
    const { id } = await params
    const body = await request.json()
    const { name, rating, content, avatar, location, productCategory, isPublished } = body

    // Validate required fields
    if (!name || !rating || !content) {
      return NextResponse.json(
        { error: 'Name, rating, and content are required' },
        { status: 400 }
      )
    }

    // Validate rating
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be an integer between 1 and 5' },
        { status: 400 }
      )
    }

    // Update testimonial
    const testimonial = await Testimonial.findOneAndUpdate(
      { id },
      {
        name: name.trim(),
        rating,
        content: content.trim(),
        avatar: avatar?.trim() || undefined,
        location: location?.trim() || undefined,
        productCategory: productCategory || 'general',
        isPublished: isPublished !== undefined ? isPublished : true
      },
      { new: true, runValidators: true }
    )

    if (!testimonial) {
      return NextResponse.json(
        { error: 'Testimonial not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(testimonial)
  } catch (error) {
    console.error('PUT /api/testimonials/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to update testimonial' },
      { status: 500 }
    )
  }
}

// DELETE /api/testimonials/[id] - Delete a testimonial
async function deleteTestimonial(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication - only admins can delete
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 401 }
      )
    }

    await dbConnect()
    
    const { id } = await params
    const testimonial = await Testimonial.findOneAndDelete({ id })

    if (!testimonial) {
      return NextResponse.json(
        { error: 'Testimonial not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ message: 'Testimonial deleted successfully' })
  } catch (error) {
    console.error('DELETE /api/testimonials/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to delete testimonial' },
      { status: 500 }
    )
  }
}

// Export CORS-wrapped functions
export const GET = withCors(getTestimonial)
export const PUT = withCors(updateTestimonial)
export const DELETE = withCors(deleteTestimonial)
export const OPTIONS = withCors(async () => new NextResponse(null, { status: 200 }))
