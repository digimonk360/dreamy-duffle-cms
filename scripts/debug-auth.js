const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config({ path: '.env.local' })

// User schema (same as in the app)
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['admin', 'editor', 'viewer'], default: 'viewer' },
  isActive: { type: Boolean, required: true, default: true },
  lastLogin: Date
}, { timestamps: true })

UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

const User = mongoose.model('User', UserSchema)

async function debugAuth() {
  try {
    console.log('🔍 Starting authentication debug...')
    
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dreamy-duffel-cms'
    console.log('📡 Connecting to MongoDB:', mongoUri)
    
    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB')

    // List all users
    const users = await User.find({})
    console.log('\n👥 All users in database:')
    console.log('Total users:', users.length)
    
    users.forEach((user, index) => {
      console.log(`\n${index + 1}. User:`)
      console.log('   📧 Email:', user.email)
      console.log('   👤 Name:', user.name)
      console.log('   🎯 Role:', user.role)
      console.log('   ✅ Active:', user.isActive)
      console.log('   🔑 Password Hash:', user.password.substring(0, 20) + '...')
      console.log('   📅 Created:', user.createdAt)
      console.log('   🕐 Last Login:', user.lastLogin || 'Never')
    })

    // Test admin login
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@dreamyduffel.com').toLowerCase()
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
    
    console.log('\n🔐 Testing admin login...')
    console.log('📧 Testing email:', adminEmail)
    console.log('🔑 Testing password:', adminPassword)
    
    const adminUser = await User.findOne({ 
      email: adminEmail,
      isActive: true 
    })
    
    if (!adminUser) {
      console.log('❌ Admin user not found or inactive')
    } else {
      console.log('✅ Admin user found')
      
      const isPasswordValid = await adminUser.comparePassword(adminPassword)
      console.log('🔐 Password validation:', isPasswordValid ? 'SUCCESS' : 'FAILED')
      
      if (!isPasswordValid) {
        console.log('\n🔧 Testing direct bcrypt comparison...')
        const directCompare = await bcrypt.compare(adminPassword, adminUser.password)
        console.log('🔐 Direct bcrypt compare:', directCompare ? 'SUCCESS' : 'FAILED')
        
        console.log('\n🔧 Password hash details:')
        console.log('   Hash length:', adminUser.password.length)
        console.log('   Hash starts with:', adminUser.password.substring(0, 10))
        console.log('   Is bcrypt hash:', adminUser.password.startsWith('$2'))
      }
    }
    
    await mongoose.disconnect()
    console.log('\n🏁 Debug completed!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Debug failed:', error)
    await mongoose.disconnect()
    process.exit(1)
  }
}

debugAuth()
