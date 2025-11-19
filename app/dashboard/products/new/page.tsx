'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Plus, X } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

const categories = [
  'handbags',
  'caps', 
  'custom',
  'hairbands',
  'earrings',
  'necklaces',
  'pillowcovers'
]

interface ProductFormData {
  id: string
  name: string
  category: string
  price: string
  description: string
  features: string[]
  images: string[]
  isCustomizable: boolean
  inStock: boolean
  isFeatured: boolean
}

  export default function NewProductPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [formData, setFormData] = useState<ProductFormData>({
    id: '',
    name: '',
    category: 'handbags',
    price: '',
    description: '',
    features: [''],
    images: [],
    isCustomizable: false,
    inStock: true,
    isFeatured: false
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Show loading toast
    const loadingToast = toast.loading('Creating product...')

    try {
      // Generate ID if not provided
      const productId = formData.id || formData.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')

      const productData = {
        ...formData,
        id: productId,
        price: parseInt(formData.price),
        features: formData.features.filter(f => f.trim() !== ''),
        images: formData.images.filter((img: string) => img.trim() !== '')
      }

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      })

      if (response.ok) {
        toast.success('Product created successfully! 🎉', { id: loadingToast })
        // Small delay to show success message before redirect
        setTimeout(() => {
          router.push('/dashboard/products')
        }, 1000)
      } else {
        const error = await response.json()
        toast.error(`Failed to create product: ${error.error}`, { id: loadingToast })
      }
    } catch (error) {
      toast.error('Failed to create product. Please try again.', { id: loadingToast })
    } finally {
      setIsLoading(false)
    }
  }

  const addFeature = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, '']
    }))
  }

  const removeFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }))
  }

  const updateFeature = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.map((f, i) => i === index ? value : f)
    }))
  }

  const addImage = () => {
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, '']
    }))
  }

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    setIsUploading(true)
    const uploadedUrls: string[] = []
    const uploadToast = toast.loading(`Uploading ${files.length} image(s)...`)

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', 'dreamy-duffel/products')

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          const result = await response.json()
          uploadedUrls.push(result.url)
        } else {
          const error = await response.json()
          toast.error(`Upload failed: ${error.error}`, { id: uploadToast })
          return
        }
      }

      // Add uploaded URLs to existing images
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }))

      toast.success(`${uploadedUrls.length} image(s) uploaded successfully! 📸`, { id: uploadToast })
    } catch (error) {
      toast.error('Upload failed. Please try again.', { id: uploadToast })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/dashboard/products">
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
          <p className="text-gray-600">Create a new product for your catalog</p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
          <CardDescription>
            Fill in the information below to create a new product
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="id">Product ID (optional)</Label>
                <Input
                  id="id"
                  value={formData.id}
                  onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
                  placeholder="Auto-generated if empty"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
                  required
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
                rows={4}
                required
              />
            </div>

            {/* Features */}
            <div className="space-y-2">
              <Label>Features</Label>
              {formData.features.map((feature: string, index: number ) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                    placeholder="Enter feature"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeFeature(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addFeature}>
                <Plus className="mr-2 h-4 w-4" />
                Add Feature
              </Button>
            </div>

            {/* Images */}
            <div className="space-y-4">
              <Label>Product Images</Label>

              {/* Image Upload Area */}
              <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isUploading ? 'border-brand-gold bg-brand-gold/5' : 'border-gray-300 hover:border-brand-gold'
              }`}>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  disabled={isUploading}
                />
                <label htmlFor="image-upload" className={`cursor-pointer ${isUploading ? 'pointer-events-none' : ''}`}>
                  <div className="flex flex-col items-center">
                    {isUploading ? (
                      <div className="spinner mb-2"></div>
                    ) : (
                      <Plus className="h-8 w-8 text-gray-400 mb-2" />
                    )}
                    <p className="text-sm text-gray-600">
                      {isUploading ? 'Uploading images...' : 'Click to upload images'}
                    </p>
                    <p className="text-xs text-gray-400">JPG, PNG, WebP up to 10MB</p>
                  </div>
                </label>
              </div>

              {/* Uploaded Images Preview */}
              {formData.images.length > 0 && formData.images[0] && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {formData.images.map((image: string, index: number) => (
                    image && (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Product image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeImage(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )
                  ))}
                </div>
              )}
            </div>

            {/* Checkboxes */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isCustomizable"
                  checked={formData.isCustomizable}
                  onChange={(e) => setFormData(prev => ({ ...prev, isCustomizable: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="isCustomizable">Customizable</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="inStock"
                  checked={formData.inStock}
                  onChange={(e) => setFormData(prev => ({ ...prev, inStock: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="inStock">In Stock</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isFeatured"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="isFeatured">Featured Product</Label>
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end space-x-4">
              <Link href="/dashboard/products">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button 
                type="submit" 
                className="bg-brand-gold hover:bg-brand-gold/90"
                disabled={isLoading}
              >
                {isLoading ? 'Creating...' : 'Create Product'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
