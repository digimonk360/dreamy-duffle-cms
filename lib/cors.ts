import { NextRequest, NextResponse } from 'next/server'

// CORS configuration
const CORS_CONFIG = {
  // Allow requests from static website and localhost
  allowedOrigins: [
    'http://localhost:8080',
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:4173',
    'http://127.0.0.1:8080',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:4173',
    // Add your production domain here
    'https://dreamyduffles.shop',
    'https://www.dreamyduffles.shop'
  ],
  allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  credentials: true,
  maxAge: 86400 // 24 hours
}

export function corsHeaders(origin?: string | null) {
  const isAllowedOrigin = origin && (
    CORS_CONFIG.allowedOrigins.includes(origin) ||
    // Allow localhost with any port in development
    (process.env.NODE_ENV === 'development' && origin.startsWith('http://localhost:'))
  )

  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': CORS_CONFIG.allowedMethods.join(', '),
    'Access-Control-Allow-Headers': CORS_CONFIG.allowedHeaders.join(', '),
    'Access-Control-Max-Age': CORS_CONFIG.maxAge.toString(),
  }

  if (isAllowedOrigin) {
    headers['Access-Control-Allow-Origin'] = origin
    if (CORS_CONFIG.credentials) {
      headers['Access-Control-Allow-Credentials'] = 'true'
    }
  }

  return headers
}

export function handleCors(request: NextRequest) {
  const origin = request.headers.get('origin')
  
  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: corsHeaders(origin)
    })
  }

  return corsHeaders(origin)
}

// Wrapper function to add CORS to API responses
export function withCors(
  handler: (request: NextRequest, context?: any) => Promise<NextResponse> | NextResponse
) {
  return async (request: NextRequest, context?: any) => {
    // Handle preflight requests
    if (request.method === 'OPTIONS') {
      const origin = request.headers.get('origin')
      return new NextResponse(null, {
        status: 200,
        headers: corsHeaders(origin)
      })
    }

    try {
      // Call the original handler
      const response = await handler(request, context)
      
      // Add CORS headers to the response
      const origin = request.headers.get('origin')
      const headers = corsHeaders(origin)
      
      Object.entries(headers).forEach(([key, value]) => {
        response.headers.set(key, value)
      })

      return response
    } catch (error) {
      console.error('API Error:', error)
      const origin = request.headers.get('origin')
      return new NextResponse(
        JSON.stringify({ error: 'Internal Server Error' }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders(origin)
          }
        }
      )
    }
  }
}
