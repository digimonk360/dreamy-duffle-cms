# Dreamy Duffel CMS

A comprehensive Content Management System for the Dreamy Duffel static website, built with Next.js, MongoDB, and Cloudinary.

## Features

- **Product Management**: Create, read, update, and delete products with full schema matching
- **Blog Management**: Manage blog posts with rich text editing capabilities
- **Media Management**: Upload and manage images through Cloudinary integration
- **User Authentication**: Secure login system with role-based access control
- **API Integration**: RESTful APIs that match the static website's data structure
- **Responsive Design**: Built with ShadCN UI components and Tailwind CSS

## Technology Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Backend**: Next.js API Routes, MongoDB with Mongoose
- **Authentication**: NextAuth.js with credentials provider
- **Media Storage**: Cloudinary for image management
- **UI Components**: ShadCN UI with Radix UI primitives
- **Styling**: Tailwind CSS with custom brand colors
- **State Management**: TanStack Query for server state

## Data Schema Alignment

The CMS exactly matches the static website's data structures:

### Product Schema
```typescript
interface Product {
  id: string
  name: string
  category: "handbags" | "caps" | "custom" | "hairbands" | "earrings" | "necklaces" | "pillowcovers"
  price: number
  description: string
  features: string[]
  images: string[]
  isCustomizable: boolean
  inStock: boolean
  isFeatured?: boolean
}
```

### Blog Post Schema
```typescript
interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  author: string
  publishedAt: string
  updatedAt: string
  category: string
  tags: string[]
  featuredImage: string
  readTime: number
  isPublished: boolean
}
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- MongoDB database (local or cloud)
- Cloudinary account for image management

### Installation

1. **Clone and navigate to the CMS directory**:
   ```bash
   cd dreamy-duffel-cms
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   ```bash
   cp .env.example .env.local
   ```
   
   Update `.env.local` with your configuration:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/dreamy-duffel-cms
   
   # NextAuth.js
   NEXTAUTH_URL=http://localhost:3001
   NEXTAUTH_SECRET=your-secret-key-here
   
   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   
   # Admin User
   ADMIN_EMAIL=admin@dreamyduffel.com
   ADMIN_PASSWORD=admin123
   ```

4. **Database Setup**:
   ```bash
   node scripts/setup.js
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Access the CMS**:
   - Open http://localhost:3001
   - Login with your admin credentials

## API Endpoints

### Products
- `GET /api/products` - List products with filtering
- `POST /api/products` - Create new product
- `GET /api/products/[id]` - Get single product
- `PUT /api/products/[id]` - Update product
- `DELETE /api/products/[id]` - Delete product

### Blog Posts
- `GET /api/blog` - List blog posts with filtering
- `POST /api/blog` - Create new blog post
- `GET /api/blog/[id]` - Get single blog post
- `PUT /api/blog/[id]` - Update blog post
- `DELETE /api/blog/[id]` - Delete blog post

### Media Upload
- `POST /api/upload` - Upload image to Cloudinary
- `DELETE /api/upload?publicId=...` - Delete image from Cloudinary

## User Roles

- **Admin**: Full access to all features including user management
- **Editor**: Can create and edit content but cannot manage users
- **Viewer**: Read-only access to content

## Integration with Static Website

The CMS provides APIs that the static website can consume to fetch dynamic content:

```javascript
// Fetch products
const products = await fetch('http://localhost:3001/api/products').then(r => r.json())

// Fetch blog posts
const posts = await fetch('http://localhost:3001/api/blog?published=true').then(r => r.json())
```

## Development

### Project Structure
```
dreamy-duffel-cms/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # CMS interface
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # ShadCN UI components
│   └── layout/           # Layout components
├── lib/                  # Utility libraries
├── models/               # MongoDB models
├── scripts/              # Setup scripts
└── types/                # TypeScript definitions
```

### Adding New Features

1. **Database Models**: Add new schemas in `/models`
2. **API Routes**: Create endpoints in `/app/api`
3. **UI Components**: Build interfaces in `/components`
4. **Pages**: Add new pages in `/app/dashboard`

## Deployment

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Deploy to your preferred platform** (Vercel, Netlify, etc.)

3. **Set environment variables** in your deployment platform

4. **Run the setup script** in production to create the admin user

## Support

For issues and questions, please refer to the documentation or create an issue in the project repository.
