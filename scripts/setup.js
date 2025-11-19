const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config({ path: '.env.local' })

// User schema (simplified for setup)
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['admin', 'editor', 'viewer'], default: 'viewer' },
  isActive: { type: Boolean, required: true, default: true },
  lastLogin: Date
}, { timestamps: true })

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  try {
    const salt = await bcrypt.genSalt(12)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error)
  }
})

UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

const User = mongoose.model('User', UserSchema)

async function setup() {
  try {
    console.log('🚀 Starting CMS setup...')

    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dreamy-duffel-cms'
    console.log('📡 Connecting to MongoDB:', mongoUri)

    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB')

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@dreamyduffel.com').toLowerCase()
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: adminEmail })

    if (existingAdmin) {
      console.log('👤 Admin user already exists')
      console.log('📧 Email:', existingAdmin.email)
      console.log('🔑 You can login with your existing password')

      // Test password comparison
      const isPasswordValid = await existingAdmin.comparePassword(adminPassword)
      console.log('🔐 Password test:', isPasswordValid ? 'VALID' : 'INVALID')

      if (!isPasswordValid) {
        console.log('⚠️  Password mismatch! Updating password...')
        existingAdmin.password = adminPassword
        await existingAdmin.save()
        console.log('✅ Password updated successfully')
      }

      await mongoose.disconnect()
      process.exit(0)
    }

    // Create admin user
    console.log('👤 Creating new admin user...')
    const adminUser = new User({
      name: 'Admin User',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      isActive: true
    })

    await adminUser.save()
    console.log('✅ Admin user created successfully!')
    console.log('📧 Email:', adminUser.email)
    console.log('🔑 Password:', adminPassword)
    console.log('🎯 Role:', adminUser.role)

    await mongoose.disconnect()
    console.log('🏁 Setup completed successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Setup failed:', error)
    await mongoose.disconnect()
    process.exit(1)
  }
}

setup()
