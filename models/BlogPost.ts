import mongoose, { Document, Schema } from 'mongoose'

// Interface matching the static website's BlogPost interface exactly
export interface IBlogPost extends Document {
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
  createdAt: Date
  modifiedAt: Date
}

const BlogPostSchema = new Schema<IBlogPost>({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v: string) {
        return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)
      },
      message: 'Slug must be lowercase with hyphens only'
    }
  },
  excerpt: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  content: {
    type: String,
    required: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  publishedAt: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^\d{4}-\d{2}-\d{2}$/.test(v)
      },
      message: 'publishedAt must be in YYYY-MM-DD format'
    }
  },
  updatedAt: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^\d{4}-\d{2}-\d{2}$/.test(v)
      },
      message: 'updatedAt must be in YYYY-MM-DD format'
    }
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  tags: [{
    type: String,
    required: true,
    trim: true,
    lowercase: true
  }],
  featuredImage: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif)$/i.test(v)
      },
      message: 'Invalid image URL format'
    }
  },
  readTime: {
    type: Number,
    required: true,
    min: 1,
    max: 60
  },
  isPublished: {
    type: Boolean,
    required: true,
    default: false
  }
}, {
  timestamps: { createdAt: 'createdAt', updatedAt: 'modifiedAt' },
  toJSON: {
    transform: function(doc, ret) {
      // Remove MongoDB _id and __v from JSON output
      delete ret._id
      delete ret.__v
      return ret
    }
  }
})

// Indexes for better query performance
BlogPostSchema.index({ slug: 1 })
BlogPostSchema.index({ category: 1 })
BlogPostSchema.index({ isPublished: 1 })
BlogPostSchema.index({ publishedAt: -1 })
BlogPostSchema.index({ tags: 1 })
BlogPostSchema.index({ title: 'text', excerpt: 'text', content: 'text' })

// Pre-save middleware to auto-generate slug from title if not provided
BlogPostSchema.pre('save', function(next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }
  next()
})

export default mongoose.models.BlogPost || mongoose.model<IBlogPost>('BlogPost', BlogPostSchema)
