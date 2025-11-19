const mongoose = require('mongoose')
require('dotenv').config()

// Testimonial Schema (simplified for seeding)
const testimonialSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  content: { type: String, required: true },
  avatar: { type: String },
  location: { type: String },
  productCategory: { type: String },
  isPublished: { type: Boolean, default: true }
}, { timestamps: true })

const Testimonial = mongoose.model('Testimonial', testimonialSchema)

const testimonials = [
  {
    id: "testimonial-1",
    name: "Sarah Johnson",
    rating: 5,
    content: "I ordered a custom handbag for my sister's birthday and it exceeded all my expectations. The quality is exceptional and the personalization was perfect!",
    location: "Mumbai, India",
    productCategory: "handbags",
    isPublished: true
  },
  {
    id: "testimonial-2",
    name: "Michael Roberts",
    rating: 5,
    content: "The customized cap I received was exactly what I wanted. Great quality, fast shipping, and amazing customer service. Will definitely order again!",
    location: "Delhi, India",
    productCategory: "caps",
    isPublished: true
  },
  {
    id: "testimonial-3",
    name: "Jessica Williams",
    rating: 5,
    content: "I've purchased several handbags from Dreamy Duffel and each one has been beautifully crafted. The attention to detail is remarkable. Highly recommend!",
    location: "Bangalore, India",
    productCategory: "handbags",
    isPublished: true
  },
  {
    id: "testimonial-4",
    name: "Priya Sharma",
    rating: 4,
    content: "Beautiful earrings with excellent craftsmanship. The packaging was also very elegant. Perfect for gifting!",
    location: "Chennai, India",
    productCategory: "earrings",
    isPublished: true
  },
  {
    id: "testimonial-5",
    name: "Rajesh Kumar",
    rating: 5,
    content: "The custom pillow covers turned out amazing! The embroidery work is top-notch and the fabric quality is excellent.",
    location: "Pune, India",
    productCategory: "pillowcovers",
    isPublished: true
  },
  {
    id: "testimonial-6",
    name: "Anita Desai",
    rating: 5,
    content: "Love the hairbands! They're stylish, comfortable, and well-made. Great addition to my accessory collection.",
    location: "Kolkata, India",
    productCategory: "hairbands",
    isPublished: true
  },
  {
    id: "testimonial-7",
    name: "Vikram Singh",
    rating: 4,
    content: "Great quality necklaces at reasonable prices. The designs are unique and the customer service is excellent.",
    location: "Jaipur, India",
    productCategory: "necklaces",
    isPublished: true
  },
  {
    id: "testimonial-8",
    name: "Meera Patel",
    rating: 5,
    content: "Absolutely love my custom handbag! The team understood exactly what I wanted and delivered beyond expectations.",
    location: "Ahmedabad, India",
    productCategory: "custom",
    isPublished: true
  }
]

async function seedTestimonials() {
  try {
    console.log('🌱 Starting testimonials seeding...')
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Clear existing testimonials
    await Testimonial.deleteMany({})
    console.log('🗑️ Cleared existing testimonials')

    // Insert new testimonials
    const result = await Testimonial.insertMany(testimonials)
    console.log(`✅ Inserted ${result.length} testimonials`)

    // Display inserted testimonials
    console.log('\n📝 Inserted testimonials:')
    result.forEach(testimonial => {
      console.log(`  - ${testimonial.name} (${testimonial.rating}⭐) - ${testimonial.productCategory}`)
    })

    console.log('\n🎉 Testimonials seeding completed successfully!')
    
  } catch (error) {
    console.error('❌ Error seeding testimonials:', error)
  } finally {
    await mongoose.disconnect()
    console.log('👋 Disconnected from MongoDB')
    process.exit(0)
  }
}

// Run the seeding
seedTestimonials()
