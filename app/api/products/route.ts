import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import dbConnect from '@/lib/mongodb'
import Product from '@/models/Product'
import { authOptions } from '@/lib/auth'
import { withCors } from '@/lib/cors'

// GET /api/products - Get all products with optional filtering
async function getProducts(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const inStock = searchParams.get('inStock')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search')

    // Build query
    const query: any = {}
    
    if (category && category !== 'all') {
      query.category = category
    }
    
    if (featured === 'true') {
      query.isFeatured = true
    }
    
    if (inStock === 'true') {
      query.inStock = true
    }

    if (search) {
      query.$text = { $search: search }
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Execute query
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    const total = await Product.countDocuments(query)

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('GET /api/products error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

// POST /api/products - Create a new product
async function createProduct(request: NextRequest) {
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
    const requiredFields = ['id', 'name', 'category', 'price', 'description', 'features', 'images']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Check if product with same ID already exists
    const existingProduct = await Product.findOne({ id: body.id })
    if (existingProduct) {
      return NextResponse.json(
        { error: 'Product with this ID already exists' },
        { status: 409 }
      )
    }

    const product = new Product(body)
    await product.save()

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('POST /api/products error:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}

// Export CORS-wrapped functions
export const GET = withCors(getProducts)
export const POST = withCors(createProduct)
export const OPTIONS = withCors(async () => new NextResponse(null, { status: 200 }))
