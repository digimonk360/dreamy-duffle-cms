import mongoose, { Document, Schema } from 'mongoose'

// Interface matching the static website's testimonial structure
export interface ITestimonial extends Document {
  id: string
  name: string
  rating: number
  content: string
  avatar?: string
  location?: string
  productCategory?: string
  isPublished: boolean
  createdAt: Date
  updatedAt: Date
}

const TestimonialSchema = new Schema<ITestimonial>({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    validate: {
      validator: function(v: number) {
        return Number.isInteger(v)
      },
      message: 'Rating must be an integer between 1 and 5'
    }
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  avatar: {
    type: String,
    required: false,
    validate: {
      validator: function(v: string) {
        // Allow empty values or valid URLs (including Cloudinary URLs)
        if (!v) return true

        // Check if it's a valid URL
        try {
          new URL(v)
          return true
        } catch {
          return false
        }
      },
      message: 'Invalid avatar URL format'
    }
  },
  location: {
    type: String,
    required: false,
    trim: true,
    maxlength: 100
  },
  productCategory: {
    type: String,
    required: false,
    enum: ["handbags", "caps", "custom", "hairbands", "earrings", "necklaces", "pillowcovers", "general"]
  },
  isPublished: {
    type: Boolean,
    required: true,
    default: true
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      // Remove MongoDB _id and __v from JSON output
      delete ret._id
      delete ret.__v

      // Ensure avatar field is included even if empty
      if (ret.avatar === undefined) {
        ret.avatar = null
      }

      return ret
    }
  }
})

// Indexes for better query performance
TestimonialSchema.index({ isPublished: 1 })
TestimonialSchema.index({ rating: -1 })
TestimonialSchema.index({ productCategory: 1 })
TestimonialSchema.index({ createdAt: -1 })
TestimonialSchema.index({ name: 'text', content: 'text' })

// Pre-save middleware to generate ID if not provided (fallback)
TestimonialSchema.pre('save', function(next) {
  if (!this.id) {
    this.id = `testimonial-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
  next()
})

export default mongoose.models.Testimonial || mongoose.model<ITestimonial>('Testimonial', TestimonialSchema)
