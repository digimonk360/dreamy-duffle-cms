import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import dbConnect from '@/lib/mongodb'
import Testimonial from '@/models/Testimonial'
import { authOptions } from '@/lib/auth'
import { withCors } from '@/lib/cors'

// GET /api/testimonials - Get all testimonials with optional filtering
async function getTestimonials(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const published = searchParams.get('published')
    const category = searchParams.get('category')
    const rating = searchParams.get('rating')
    const search = searchParams.get('search')

    // Build filter object
    const filter: any = {}
    
    if (published !== null) {
      filter.isPublished = published === 'true'
    }
    
    if (category && category !== 'all') {
      filter.productCategory = category
    }
    
    if (rating) {
      filter.rating = parseInt(rating)
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ]
    }

    // Calculate pagination
    const skip = (page - 1) * limit
    
    // Get testimonials with pagination
    const [testimonials, total] = await Promise.all([
      Testimonial.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Testimonial.countDocuments(filter)
    ])

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      testimonials,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    })
  } catch (error) {
    console.error('GET /api/testimonials error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch testimonials' },
      { status: 500 }
    )
  }
}

// POST /api/testimonials - Create a new testimonial
async function createTestimonial(request: NextRequest) {
  try {
    // Check authentication for creating testimonials
    const session = await getServerSession(authOptions)
    if (!session || !['admin', 'editor'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const body = await request.json()
    const { name, rating, content, avatar, location, productCategory, isPublished } = body

    // Debug logging
    console.log('📝 Creating testimonial with data:', {
      name,
      rating,
      content: content?.substring(0, 50) + '...',
      avatar,
      location,
      productCategory,
      isPublished
    })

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

    // Generate unique ID
    const testimonialId = `testimonial-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Create testimonial
    const testimonial = new Testimonial({
      id: testimonialId,
      name: name.trim(),
      rating,
      content: content.trim(),
      avatar: avatar?.trim() || undefined,
      location: location?.trim() || undefined,
      productCategory: productCategory || 'general',
      isPublished: isPublished !== undefined ? isPublished : true
    })

    await testimonial.save()

    // Debug logging
    console.log('✅ Testimonial saved:', {
      id: testimonial.id,
      name: testimonial.name,
      avatar: testimonial.avatar,
      hasAvatar: !!testimonial.avatar
    })

    return NextResponse.json(testimonial, { status: 201 })
  } catch (error) {
    console.error('POST /api/testimonials error:', error)
    
    // Type guard to check if error has a code property (MongoDB duplicate key error)
    if (error && typeof error === 'object' && 'code' in error && (error as any).code === 11000) {
      return NextResponse.json(
        { error: 'Testimonial with this ID already exists' },
        { status: 409 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to create testimonial' },
      { status: 500 }
    )
  }
}

// Export CORS-wrapped functions
export const GET = withCors(getTestimonials)
export const POST = withCors(createTestimonial)
export const OPTIONS = withCors(async () => new NextResponse(null, { status: 200 }))
