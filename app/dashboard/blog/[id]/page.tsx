'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Edit, Trash2, ExternalLink, Clock, User, Calendar, Tag } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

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
  isPublished: boolean
  readTime: number
}

async function fetchBlogPost(id: string) {
  const response = await fetch(`/api/blog/${id}`)
  if (!response.ok) throw new Error('Failed to fetch blog post')
  return response.json()
}

interface BlogDetailPageProps {
  params: Promise<{ id: string }>
}

export default function BlogDetailPage({ params }: BlogDetailPageProps) {
  const router = useRouter()
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null)

  // Resolve params
  useState(() => {
    params.then(setResolvedParams)
  })

  const { data: post, isLoading, error } = useQuery({
    queryKey: ['blog-post', resolvedParams?.id],
    queryFn: () => fetchBlogPost(resolvedParams!.id),
    enabled: !!resolvedParams?.id,
  })

  const handleDelete = async () => {
    if (!post) return

    const deleteToast = toast.loading('Deleting blog post...')

    try {
      const response = await fetch(`/api/blog/${post.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Blog post deleted successfully! 🗑️', { id: deleteToast })
        router.push('/dashboard/blog')
      } else {
        const error = await response.json()
        toast.error(`Delete failed: ${error.error}`, { id: deleteToast })
      }
    } catch (error) {
      toast.error('Delete failed. Please try again.', { id: deleteToast })
    }
  }

  const handleTogglePublish = async () => {
    if (!post) return

    const action = post.isPublished ? 'unpublish' : 'publish'
    const publishToast = toast.loading(`${action === 'publish' ? 'Publishing' : 'Unpublishing'} blog post...`)

    try {
      const response = await fetch(`/api/blog/${post.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isPublished: !post.isPublished }),
      })

      if (response.ok) {
        const successMessage = action === 'publish' 
          ? 'Blog post published successfully! 🎉' 
          : 'Blog post unpublished successfully! 📝'
        toast.success(successMessage, { id: publishToast })
        // Refresh the data
        window.location.reload()
      } else {
        const error = await response.json()
        toast.error(`${action} failed: ${error.error}`, { id: publishToast })
      }
    } catch (error) {
      toast.error(`${action} failed. Please try again.`, { id: publishToast })
    }
  }

  if (!resolvedParams) {
    return (
      <div className="flex justify-center py-8">
        <div className="spinner"></div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="spinner"></div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Blog Post Not Found</h2>
        <p className="text-gray-600 mb-4">The blog post you're looking for doesn't exist.</p>
        <Link href="/dashboard/blog">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/blog">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{post.title}</h1>
            <p className="text-gray-600">Blog Post Details</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={handleTogglePublish}
            className={post.isPublished ? "text-orange-600 hover:text-orange-700" : "text-green-600 hover:text-green-700"}
          >
            {post.isPublished ? '📤 Unpublish' : '📝 Publish'}
          </Button>
          <Link href={`/dashboard/blog/${post.id}/edit`}>
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </Link>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Blog Post</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{post.title}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Featured Image */}
          {post.featuredImage && (
            <Card>
              <CardContent className="p-0">
                <div className="relative">
                  <img
                    src={post.featuredImage}
                    alt={post.title}
                    className="w-full h-64 object-cover rounded-t-lg"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => window.open(post.featuredImage, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Content */}
          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle>Publication Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge 
                variant={post.isPublished ? "default" : "secondary"}
                className="text-sm"
              >
                {post.isPublished ? '✅ Published' : '📝 Draft'}
              </Badge>
            </CardContent>
          </Card>

          {/* Post Info */}
          <Card>
            <CardHeader>
              <CardTitle>Post Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{post.author}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{formatDate(post.publishedAt)}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{post.readTime} min read</span>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Category</label>
                <p className="text-sm capitalize">{post.category}</p>
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Tag className="mr-2 h-4 w-4" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Excerpt */}
          <Card>
            <CardHeader>
              <CardTitle>Excerpt</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700 leading-relaxed">
                {post.excerpt}
              </p>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <label className="text-sm font-medium text-gray-500">Post ID</label>
                <p className="font-mono text-xs">{post.id}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Slug</label>
                <p className="font-mono text-xs">{post.slug}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-xs">{formatDate(post.updatedAt)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
