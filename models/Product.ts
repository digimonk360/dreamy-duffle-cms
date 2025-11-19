import mongoose, { Document, Schema } from 'mongoose'

// Product categories matching the static website exactly
export type ProductCategory = 
  | "handbags"
  | "caps" 
  | "custom"
  | "hairbands"
  | "earrings"
  | "necklaces"
  | "pillowcovers"

// Interface matching the static website's Product interface exactly
export interface IProduct extends Document {
  id: string
  name: string
  category: ProductCategory
  price: number
  description: string
  features: string[]
  images: string[]
  isCustomizable: boolean
  inStock: boolean
  isFeatured?: boolean
  createdAt: Date
  updatedAt: Date
}

const ProductSchema = new Schema<IProduct>({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ["handbags", "caps", "custom", "hairbands", "earrings", "necklaces", "pillowcovers"]
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  features: [{
    type: String,
    required: true,
    trim: true
  }],
  images: [{
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif)$/i.test(v)
      },
      message: 'Invalid image URL format'
    }
  }],
  isCustomizable: {
    type: Boolean,
    required: true,
    default: false
  },
  inStock: {
    type: Boolean,
    required: true,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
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
ProductSchema.index({ category: 1 })
ProductSchema.index({ isFeatured: 1 })
ProductSchema.index({ inStock: 1 })
ProductSchema.index({ price: 1 })
ProductSchema.index({ name: 'text', description: 'text' })

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema)
