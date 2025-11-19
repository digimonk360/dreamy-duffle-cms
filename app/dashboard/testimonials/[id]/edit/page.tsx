'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Save, Star, Upload, X } from 'lucide-react'
import { toast } from 'sonner'

interface Testimonial {
  id: string
  name: string
  rating: number
  content: string
  avatar?: string
  location?: string
  productCategory?: string
  isPublished: boolean
}

export default function EditTestimonialPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useParams()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    rating: 5,
    content: '',
    avatar: '',
    location: '',
    productCategory: 'general',
    isPublished: true
  })

  // Fetch testimonial data
  useEffect(() => {
    const fetchTestimonial = async () => {
      try {
        const response = await fetch(`/api/testimonials/${params.id}`)
        if (!response.ok) throw new Error('Failed to fetch testimonial')
        
        const testimonial: Testimonial = await response.json()
        setFormData({
          name: testimonial.name,
          rating: testimonial.rating,
          content: testimonial.content,
          avatar: testimonial.avatar || '',
          location: testimonial.location || '',
          productCategory: testimonial.productCategory || 'general',
          isPublished: testimonial.isPublished
        })
      } catch (error) {
        console.error('Error fetching testimonial:', error)
        toast.error('Failed to load testimonial')
        router.push('/dashboard/testimonials')
      } finally {
        setFetching(false)
      }
    }

    if (params.id) {
      fetchTestimonial()
    }
  }, [params.id, router])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB')
      return
    }

    try {
      setUploading(true)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'testimonials')

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Failed to upload image')
      }

      const data = await response.json()
      console.log('📸 Upload response:', data)

      const imageUrl = data.secure_url || data.url
      console.log('🖼️ Setting avatar URL:', imageUrl)

      setFormData(prev => {
        const newFormData = { ...prev, avatar: imageUrl }
        console.log('📝 Updated form data:', newFormData)
        return newFormData
      })
      toast.success('Image uploaded successfully')

      // Reset file input
      const fileInput = document.getElementById('avatar-upload') as HTMLInputElement
      if (fileInput) {
        fileInput.value = ''
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      toast.error('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const removeImage = () => {
    setFormData(prev => ({ ...prev, avatar: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim() || !formData.content.trim()) {
      toast.error('Name and content are required')
      return
    }

    try {
      setLoading(true)
      
      const response = await fetch(`/api/testimonials/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update testimonial')
      }

      toast.success('Testimonial updated successfully')
      router.push('/dashboard/testimonials')
    } catch (error) {
      console.error('Error updating testimonial:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update testimonial')
    } finally {
      setLoading(false)
    }
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={20}
        className={`cursor-pointer ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        onClick={() => setFormData({ ...formData, rating: i + 1 })}
      />
    ))
  }

  if (!session || !['admin', 'editor'].includes(session.user.role)) {
    return <div>Unauthorized</div>
  }

  if (fetching) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Testimonial</h1>
          <p className="text-gray-600 mt-2">Update testimonial details</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Testimonial Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Customer Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter customer name"
                  required
                />
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="City, Country"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="rating">Rating *</Label>
              <div className="flex items-center gap-2 mt-2">
                {renderStars(formData.rating)}
                <span className="ml-2 text-sm text-gray-600">({formData.rating} star{formData.rating !== 1 ? 's' : ''})</span>
              </div>
            </div>

            <div>
              <Label htmlFor="content">Testimonial Content *</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Enter the customer's testimonial..."
                rows={4}
                required
              />
            </div>

            <div>
              <Label htmlFor="avatar">Customer Avatar (Optional)</Label>
              <div className="mt-2">
                {/* Debug info */}
                {process.env.NODE_ENV === 'development' && (
                  <div className="mb-2 p-2 bg-gray-100 rounded text-xs">
                    <strong>Debug:</strong> avatar = "{formData.avatar}"
                  </div>
                )}
                {formData.avatar ? (
                  <div className="relative inline-block">
                    <img
                      src={formData.avatar}
                      alt="Avatar preview"
                      className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                      onError={(e) => {
                        console.error('❌ Image failed to load:', formData.avatar)
                        e.currentTarget.style.display = 'none'
                      }}
                      onLoad={() => {
                        console.log('✅ Image loaded successfully:', formData.avatar)
                      }}
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center">
                      <Upload className="w-8 h-8 text-gray-400" />
                    </div>
                    <div>
                      <input
                        type="file"
                        id="avatar-upload"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('avatar-upload')?.click()}
                        disabled={uploading}
                        className="flex items-center gap-2"
                      >
                        <Upload size={16} />
                        {uploading ? 'Uploading...' : 'Upload Image'}
                      </Button>
                      <p className="text-sm text-gray-500 mt-1">
                        JPG, PNG, GIF up to 5MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="category">Product Category</Label>
              <Select
                value={formData.productCategory}
                onValueChange={(value) => setFormData({ ...formData, productCategory: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="handbags">Handbags</SelectItem>
                  <SelectItem value="caps">Caps</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                  <SelectItem value="hairbands">Hairbands</SelectItem>
                  <SelectItem value="earrings">Earrings</SelectItem>
                  <SelectItem value="necklaces">Necklaces</SelectItem>
                  <SelectItem value="pillowcovers">Pillow Covers</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="published"
                checked={formData.isPublished}
                onCheckedChange={(checked) => setFormData({ ...formData, isPublished: checked })}
              />
              <Label htmlFor="published">Published</Label>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading} className="flex items-center gap-2">
                <Save size={20} />
                {loading ? 'Updating...' : 'Update Testimonial'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
