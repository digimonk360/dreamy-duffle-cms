'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, FileText, TrendingUp, MessageSquare } from 'lucide-react'

async function fetchDashboardStats() {
  const [productsRes, blogRes, testimonialsRes] = await Promise.all([
    fetch('/api/products?limit=1'),
    fetch('/api/blog?limit=1'),
    fetch('/api/testimonials?limit=1')
  ])

  const [productsData, blogData, testimonialsData] = await Promise.all([
    productsRes.json(),
    blogRes.json(),
    testimonialsRes.json()
  ])

  return {
    totalProducts: productsData.pagination?.total || 0,
    totalBlogPosts: blogData.pagination?.total || 0,
    totalTestimonials: testimonialsData.pagination?.total || 0,
    featuredProducts: 0, // Will be calculated from products
    publishedPosts: 0, // Will be calculated from blog posts
  }
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
  })

  const statCards = [
    {
      title: 'Total Products',
      value: stats?.totalProducts || 0,
      description: 'Products in catalog',
      icon: Package,
      color: 'text-blue-600',
    },
    {
      title: 'Blog Posts',
      value: stats?.totalBlogPosts || 0,
      description: 'Published articles',
      icon: FileText,
      color: 'text-green-600',
    },
    {
      title: 'Testimonials',
      value: stats?.totalTestimonials || 0,
      description: 'Customer reviews',
      icon: MessageSquare,
      color: 'text-orange-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to your content management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : stat.value}
              </div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks to get you started
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link
              href="/dashboard/products/new"
              className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="font-medium">Add New Product</div>
              <div className="text-sm text-gray-600">Create a new product listing</div>
            </Link>
            <Link
              href="/dashboard/blog/new"
              className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="font-medium">Write Blog Post</div>
              <div className="text-sm text-gray-600">Create a new blog article</div>
            </Link>
            <Link
              href="/dashboard/testimonials/new"
              className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="font-medium">Add Testimonial</div>
              <div className="text-sm text-gray-600">Create a new customer review</div>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest changes to your content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-600">
              No recent activity to display
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
