'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react'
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
  author: string
  publishedAt: string
  category: string
  tags: string[]
  isPublished: boolean
  readTime: number
}

async function fetchBlogPosts(page = 1, search = '', published = '') {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: '10',
    ...(search && { search }),
    ...(published && { published }),
  })

  const response = await fetch(`/api/blog?${params}`)
  if (!response.ok) throw new Error('Failed to fetch blog posts')
  return response.json()
}

export default function BlogPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [publishedFilter, setPublishedFilter] = useState('')

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['blog-posts', page, search, publishedFilter],
    queryFn: () => fetchBlogPosts(page, search, publishedFilter),
  })

  const handleDelete = async (postId: string) => {
    const deleteToast = toast.loading('Deleting blog post...')

    try {
      const response = await fetch(`/api/blog/${postId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        refetch()
        toast.success('Blog post deleted successfully! 🗑️', { id: deleteToast })
      } else {
        const error = await response.json()
        toast.error(`Delete failed: ${error.error}`, { id: deleteToast })
      }
    } catch (error) {
      toast.error('Delete failed. Please try again.', { id: deleteToast })
    }
  }

  const handleTogglePublish = async (postId: string, currentStatus: boolean, postTitle: string) => {
    const action = currentStatus ? 'unpublish' : 'publish'
    const publishToast = toast.loading(`${action === 'publish' ? 'Publishing' : 'Unpublishing'} blog post...`)

    try {
      const response = await fetch(`/api/blog/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isPublished: !currentStatus }),
      })

      if (response.ok) {
        refetch()
        const successMessage = action === 'publish'
          ? 'Blog post published successfully! 🎉'
          : 'Blog post unpublished successfully! 📝'
        toast.success(successMessage, { id: publishToast })
      } else {
        const error = await response.json()
        toast.error(`${action} failed: ${error.error}`, { id: publishToast })
      }
    } catch (error) {
      toast.error(`${action} failed. Please try again.`, { id: publishToast })
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blog Posts</h1>
          <p className="text-gray-600">Manage your blog content</p>
        </div>
        <Link href="/dashboard/blog/new">
          <Button className="bg-brand-gold hover:bg-brand-gold/90">
            <Plus className="mr-2 h-4 w-4" />
            New Post
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search posts..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <select
              value={publishedFilter}
              onChange={(e) => setPublishedFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
            >
              <option value="">All Posts</option>
              <option value="true">Published</option>
              <option value="false">Draft</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Posts List */}
      <Card>
        <CardHeader>
          <CardTitle>Blog Posts</CardTitle>
          <CardDescription>
            {data?.pagination?.total || 0} posts total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="spinner"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">
              Failed to load blog posts
            </div>
          ) : data?.posts?.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No blog posts found
            </div>
          ) : (
            <div className="space-y-4">
              {data?.posts?.map((post: BlogPost) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{post.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{post.excerpt}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
                      <span>By {post.author}</span>
                      <span>{formatDate(post.publishedAt)}</span>
                      <span>{post.category}</span>
                      <span>{post.readTime} min read</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Label htmlFor={`publish-${post.id}`} className="text-sm font-medium">
                        {post.isPublished ? 'Published' : 'Draft'}
                      </Label>
                      <Switch
                        id={`publish-${post.id}`}
                        checked={post.isPublished}
                        onCheckedChange={() => handleTogglePublish(post.id, post.isPublished, post.title)}
                        className="data-[state=checked]:bg-green-600"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Link href={`/dashboard/blog/${post.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/dashboard/blog/${post.id}/edit`}>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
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
                            <AlertDialogAction
                              onClick={() => handleDelete(post.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {data?.pagination && data.pagination.pages > 1 && (
            <div className="flex justify-center mt-6 space-x-2">
              <Button
                variant="outline"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 py-2 text-sm text-gray-700">
                Page {page} of {data.pagination.pages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage(page + 1)}
                disabled={page === data.pagination.pages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
