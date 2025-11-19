'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Plus, X, Eye, Edit } from 'lucide-react'
import Link from 'next/link'
import { generateSlug, calculateReadTime } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'
import toast from 'react-hot-toast'

export default function EditBlogPostPage() {
  const router = useRouter()
  const params = useParams()
  const postId = params.id as string
  
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit')
  const [formData, setFormData] = useState({
    id: '',
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    author: '',
    category: '',
    tags: [''],
    featuredImage: '',
    isPublished: false
  })

  // Fetch existing blog post data
  useEffect(() => {
    const fetchBlogPost = async () => {
      try {
        const response = await fetch(`/api/blog/${postId}`)
        if (response.ok) {
          const post = await response.json()
          setFormData({
            id: post.id,
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt,
            content: post.content,
            author: post.author,
            category: post.category,
            tags: post.tags.length > 0 ? post.tags : [''],
            featuredImage: post.featuredImage,
            isPublished: post.isPublished
          })
        } else {
          toast.error('Blog post not found')
          router.push('/dashboard/blog')
        }
      } catch (error) {
        toast.error('Failed to fetch blog post')
        router.push('/dashboard/blog')
      } finally {
        setIsFetching(false)
      }
    }

    fetchBlogPost()
  }, [postId, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    // Show loading toast
    const loadingToast = toast.loading('Updating blog post...')

    try {
      const currentDate = new Date().toISOString().split('T')[0]
      
      const postData = {
        ...formData,
        updatedAt: currentDate,
        readTime: calculateReadTime(formData.content),
        tags: formData.tags.filter(tag => tag.trim() !== '')
      }

      const response = await fetch(`/api/blog/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      })

      if (response.ok) {
        toast.success('Blog post updated successfully! 🎉', { id: loadingToast })
        // Small delay to show success message before redirect
        setTimeout(() => {
          router.push('/dashboard/blog')
        }, 1000)
      } else {
        const error = await response.json()
        toast.error(`Error: ${error.error}`, { id: loadingToast })
      }
    } catch (error) {
      toast.error('Failed to update blog post', { id: loadingToast })
    } finally {
      setIsLoading(false)
    }
  }

  const addTag = () => {
    setFormData(prev => ({
      ...prev,
      tags: [...prev.tags, '']
    }))
  }

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }))
  }

  const updateTag = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.map((tag, i) => i === index ? value : tag)
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const uploadToast = toast.loading('Uploading featured image...')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'dreamy-duffel/blog')

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const result = await response.json()
        setFormData(prev => ({
          ...prev,
          featuredImage: result.url
        }))
        toast.success('Featured image uploaded successfully! 🖼️', { id: uploadToast })
      } else {
        const error = await response.json()
        toast.error(`Upload failed: ${error.error}`, { id: uploadToast })
      }
    } catch (error) {
      toast.error('Upload failed', { id: uploadToast })
    } finally {
      setIsUploading(false)
    }
  }

  if (isFetching) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/dashboard/blog">
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Blog Post</h1>
          <p className="text-gray-600">Update blog post information</p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Post Details</CardTitle>
          <CardDescription>
            Update the information below to modify the blog post
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    title: e.target.value,
                    slug: generateSlug(e.target.value)
                  }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="Auto-generated from title"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="author">Author *</Label>
                <Input
                  id="author"
                  value={formData.author}
                  onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">Excerpt *</Label>
              <textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
                rows={3}
                maxLength={500}
                required
              />
              <p className="text-sm text-gray-500">{formData.excerpt.length}/500 characters</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="content">Content *</Label>
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant={editorMode === 'edit' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setEditorMode('edit')}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant={editorMode === 'preview' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setEditorMode('preview')}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Preview
                  </Button>
                </div>
              </div>
              
              {editorMode === 'edit' ? (
                <textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full h-96 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold font-mono text-sm"
                  placeholder="Write your blog post content in Markdown..."
                  required
                />
              ) : (
                <div className="border border-gray-300 rounded-md p-4 h-96 overflow-auto prose max-w-none">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                  >
                    {formData.content}
                  </ReactMarkdown>
                </div>
              )}
              
              <p className="text-sm text-gray-500 mt-2">
                Estimated read time: {calculateReadTime(formData.content)} minutes
              </p>
              
              {editorMode === 'edit' && (
                <div className="bg-gray-50 p-4 rounded-md">
                  <h4 className="font-medium text-gray-700 mb-2">Markdown Cheat Sheet</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <div><code># Heading</code> - H1</div>
                    <div><code>## Heading</code> - H2</div>
                    <div><code>*italic*</code> - Italic</div>
                    <div><code>**bold**</code> - Bold</div>
                    <div><code>[link](url)</code> - Link</div>
                    <div><code>![alt](url)</code> - Image</div>
                    <div><code>- List item</code> - List</div>
                    <div><code>```code```</code> - Code</div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <Label>Featured Image *</Label>
              
              {/* Image Upload Area */}
              <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isUploading ? 'border-brand-gold bg-brand-gold/5' : 'border-gray-300 hover:border-brand-gold'
              }`}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="featured-image-upload"
                  disabled={isUploading}
                />
                <label htmlFor="featured-image-upload" className={`cursor-pointer ${isUploading ? 'pointer-events-none' : ''}`}>
                  <div className="flex flex-col items-center">
                    {isUploading ? (
                      <div className="spinner mb-2"></div>
                    ) : (
                      <Plus className="h-8 w-8 text-gray-400 mb-2" />
                    )}
                    <p className="text-sm text-gray-600">
                      {isUploading ? 'Uploading image...' : 'Click to upload new featured image'}
                    </p>
                    <p className="text-xs text-gray-400">JPG, PNG, WebP up to 10MB</p>
                  </div>
                </label>
              </div>

              {/* Image Preview */}
              {formData.featuredImage && (
                <div className="relative">
                  <img
                    src={formData.featuredImage}
                    alt="Featured image preview"
                    className="w-full h-48 object-cover rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => setFormData(prev => ({ ...prev, featuredImage: '' }))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label>Tags</Label>
              {formData.tags.map((tag, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    value={tag}
                    onChange={(e) => updateTag(index, e.target.value)}
                    placeholder="Enter tag"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeTag(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addTag}>
                <Plus className="mr-2 h-4 w-4" />
                Add Tag
              </Button>
            </div>

            {/* Publish Status */}
            <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
              <Label className="text-base font-medium mb-3 block">Publication Status</Label>
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData(prev => ({ ...prev, isPublished: e.target.checked }))}
                  className="w-4 h-4 text-brand-gold bg-gray-100 border-gray-300 rounded focus:ring-brand-gold focus:ring-2"
                />
                <Label htmlFor="isPublished" className="text-sm font-medium cursor-pointer">
                  {formData.isPublished ? '✅ Published' : '📝 Draft'}
                </Label>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {formData.isPublished
                  ? 'This post is currently visible to the public.'
                  : 'This post is saved as a draft and is not visible to the public.'}
              </p>
            </div>

            {/* Submit */}
            <div className="flex justify-end space-x-4">
              <Link href="/dashboard/blog">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button 
                type="submit" 
                className="bg-brand-gold hover:bg-brand-gold/90"
                disabled={isLoading}
              >
                {isLoading ? 'Updating...' : 'Update Post'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}