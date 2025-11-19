'use client'

import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Settings, User, Database, Cloud } from 'lucide-react'

export default function SettingsPage() {
  const { data: session } = useSession()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your CMS configuration</p>
      </div>

      {/* User Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" />
            User Profile
          </CardTitle>
          <CardDescription>
            Your account information and preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={session?.user?.name || ''}
                readOnly
                className="bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={session?.user?.email || ''}
                readOnly
                className="bg-gray-50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Input
              id="role"
              value={session?.user?.role || ''}
              readOnly
              className="bg-gray-50"
            />
          </div>
        </CardContent>
      </Card>

      {/* Database Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Database className="mr-2 h-5 w-5" />
            Database Configuration
          </CardTitle>
          <CardDescription>
            MongoDB connection and data management
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mongodb-uri">MongoDB URI</Label>
            <Input
              id="mongodb-uri"
              value="mongodb://localhost:27017/dreamy-duffel-cms"
              readOnly
              className="bg-gray-50"
            />
          </div>
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <h4 className="font-medium">Database Status</h4>
              <p className="text-sm text-gray-600">Connection is active</p>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
        </CardContent>
      </Card>

      {/* Cloudinary Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Cloud className="mr-2 h-5 w-5" />
            Cloudinary Configuration
          </CardTitle>
          <CardDescription>
            Image storage and management settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cloud-name">Cloud Name</Label>
            <Input
              id="cloud-name"
              value={process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'Not configured'}
              readOnly
              className="bg-gray-50"
            />
          </div>
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <h4 className="font-medium">Cloudinary Status</h4>
              <p className="text-sm text-gray-600">Ready for image uploads</p>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
        </CardContent>
      </Card>

      {/* API Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            API Configuration
          </CardTitle>
          <CardDescription>
            API endpoints for static website integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium mb-2">Products API</h4>
              <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                GET /api/products
              </code>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium mb-2">Blog API</h4>
              <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                GET /api/blog?published=true
              </code>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium mb-2">Testimonials API</h4>
              <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                GET /api/testimonials?published=true
              </code>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium mb-2">Export API</h4>
              <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                GET /api/export?type=all
              </code>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle>System Information</CardTitle>
          <CardDescription>
            CMS version and environment details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>CMS Version</Label>
              <div className="text-sm text-gray-600">1.0.0</div>
            </div>
            <div className="space-y-2">
              <Label>Environment</Label>
              <div className="text-sm text-gray-600">Development</div>
            </div>
            <div className="space-y-2">
              <Label>Next.js Version</Label>
              <div className="text-sm text-gray-600">15.0.3</div>
            </div>
            <div className="space-y-2">
              <Label>Node.js Version</Label>
              <div className="text-sm text-gray-600">{process.version}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
