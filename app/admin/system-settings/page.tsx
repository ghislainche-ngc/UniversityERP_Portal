'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ERPLayout } from '@/components/erp-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Plus, Edit, Trash2, Settings, Save, Database, Mail, Shield, Globe, Clock } from 'lucide-react'
import { toast } from 'sonner'

interface SystemSetting {
  id: string
  key: string
  value: string
  description?: string
  category: 'general' | 'email' | 'security' | 'academic' | 'notification'
  data_type: 'string' | 'number' | 'boolean' | 'json'
  is_public: boolean
  created_at: string
  updated_at: string
}

interface BackupRecord {
  id: string
  backup_type: 'full' | 'incremental' | 'schema'
  file_path: string
  file_size: number
  status: 'pending' | 'completed' | 'failed'
  created_at: string
}

export default function SystemSettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name, role')
          .eq('id', user.id)
          .single()
        
        setUser({
          ...user,
          full_name: profile?.full_name || user.email?.split('@')[0] || 'Admin User',
          role: profile?.role || 'admin'
        })
      }
      setLoading(false)
    }
    getUser()
   }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  if (!user) {
    return <div className="flex items-center justify-center h-screen">Please log in</div>
  }

  return (
    <ERPLayout 
      userRole="admin" 
      userName={user.full_name} 
      userEmail={user.email}
      pageTitle="System Settings"
    >
      <SystemSettingsContent />
    </ERPLayout>
  )
}

function SystemSettingsContent() {
  const [settings, setSettings] = useState<SystemSetting[]>([])
  const [backups, setBackups] = useState<BackupRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSetting, setEditingSetting] = useState<SystemSetting | null>(null)
  const [formData, setFormData] = useState({
    key: '',
    value: '',
    description: '',
    category: 'general' as 'general' | 'email' | 'security' | 'academic' | 'notification',
    data_type: 'string' as 'string' | 'number' | 'boolean' | 'json',
    is_public: false
  })

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch system settings
      const { data: settingsData, error: settingsError } = await supabase
        .from('system_settings')
        .select('*')
        .order('category')
        .order('key')

      if (settingsError) throw settingsError

      // Fetch backup records
      const { data: backupsData, error: backupsError } = await supabase
        .from('backup_records')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      if (backupsError) throw backupsError

      setSettings(settingsData || [])
      setBackups(backupsData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      let processedValue = formData.value
      
      // Process value based on data type
      if (formData.data_type === 'boolean') {
        processedValue = formData.value.toLowerCase() === 'true' ? 'true' : 'false'
      } else if (formData.data_type === 'number') {
        if (isNaN(Number(formData.value))) {
          toast.error('Invalid number value')
          return
        }
      } else if (formData.data_type === 'json') {
        try {
          JSON.parse(formData.value)
        } catch {
          toast.error('Invalid JSON format')
          return
        }
      }
      
      const settingData = {
        ...formData,
        value: processedValue
      }
      
      if (editingSetting) {
        const { error } = await supabase
          .from('system_settings')
          .update(settingData)
          .eq('id', editingSetting.id)

        if (error) throw error
        toast.success('Setting updated successfully')
      } else {
        const { error } = await supabase
          .from('system_settings')
          .insert([settingData])

        if (error) throw error
        toast.success('Setting created successfully')
      }

      setIsDialogOpen(false)
      setEditingSetting(null)
      resetForm()
      fetchData()
    } catch (error) {
      console.error('Error saving setting:', error)
      toast.error('Failed to save setting')
    }
  }

  const handleEdit = (setting: SystemSetting) => {
    setEditingSetting(setting)
    setFormData({
      key: setting.key,
      value: setting.value,
      description: setting.description || '',
      category: setting.category,
      data_type: setting.data_type,
      is_public: setting.is_public
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this setting?')) return

    try {
      const { error } = await supabase
        .from('system_settings')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Setting deleted successfully')
      fetchData()
    } catch (error) {
      console.error('Error deleting setting:', error)
      toast.error('Failed to delete setting')
    }
  }

  const handleCreateBackup = async (backupType: 'full' | 'incremental' | 'schema') => {
    try {
      const { error } = await supabase
        .from('backup_records')
        .insert([{
          backup_type: backupType,
          file_path: `/backups/${backupType}_${Date.now()}.sql`,
          file_size: 0,
          status: 'pending'
        }])

      if (error) throw error
      toast.success(`${backupType} backup initiated successfully`)
      fetchData()
    } catch (error) {
      console.error('Error creating backup:', error)
      toast.error('Failed to create backup')
    }
  }

  const resetForm = () => {
    setFormData({
      key: '',
      value: '',
      description: '',
      category: 'general',
      data_type: 'string',
      is_public: false
    })
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'general': return <Settings className="h-4 w-4" />
      case 'email': return <Mail className="h-4 w-4" />
      case 'security': return <Shield className="h-4 w-4" />
      case 'academic': return <Globe className="h-4 w-4" />
      case 'notification': return <Clock className="h-4 w-4" />
      default: return <Settings className="h-4 w-4" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'general': return 'bg-blue-100 text-blue-800'
      case 'email': return 'bg-green-100 text-green-800'
      case 'security': return 'bg-red-100 text-red-800'
      case 'academic': return 'bg-purple-100 text-purple-800'
      case 'notification': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'failed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getSettingsByCategory = (category: string) => {
    return settings.filter(setting => setting.category === category)
  }

  const renderSettingValue = (setting: SystemSetting) => {
    if (setting.data_type === 'boolean') {
      return (
        <Badge className={setting.value === 'true' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
          {setting.value === 'true' ? 'Enabled' : 'Disabled'}
        </Badge>
      )
    }
    
    if (setting.data_type === 'json') {
      return (
        <code className="text-xs bg-gray-100 px-2 py-1 rounded max-w-xs truncate block">
          {setting.value}
        </code>
      )
    }
    
    return (
      <span className="max-w-xs truncate block" title={setting.value}>
        {setting.value}
      </span>
    )
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
          <p className="text-muted-foreground">Configure system-wide settings and manage backups</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingSetting(null) }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Setting
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingSetting ? 'Edit Setting' : 'Add New Setting'}</DialogTitle>
              <DialogDescription>
                {editingSetting ? 'Update system setting' : 'Create a new system setting'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="key">Key</Label>
                <Input
                  id="key"
                  value={formData.key}
                  onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                  placeholder="e.g., app.name, email.smtp.host"
                  required
                />
              </div>
              <div>
                <Label htmlFor="value">Value</Label>
                {formData.data_type === 'boolean' ? (
                  <Select value={formData.value} onValueChange={(value) => setFormData({ ...formData, value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select boolean value" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">True</SelectItem>
                      <SelectItem value="false">False</SelectItem>
                    </SelectContent>
                  </Select>
                ) : formData.data_type === 'json' ? (
                  <Textarea
                    id="value"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    placeholder='{"key": "value"}'
                    rows={4}
                    required
                  />
                ) : (
                  <Input
                    id="value"
                    type={formData.data_type === 'number' ? 'number' : 'text'}
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    required
                  />
                )}
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of this setting"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value: any) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="security">Security</SelectItem>
                      <SelectItem value="academic">Academic</SelectItem>
                      <SelectItem value="notification">Notification</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="data_type">Data Type</Label>
                  <Select value={formData.data_type} onValueChange={(value: any) => setFormData({ ...formData, data_type: value, value: '' })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="string">String</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="boolean">Boolean</SelectItem>
                      <SelectItem value="json">JSON</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_public"
                  checked={formData.is_public}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_public: checked as boolean })}
                />
                <Label htmlFor="is_public">Public (accessible to frontend)</Label>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSetting ? 'Update' : 'Create'} Setting
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="backups">Backups</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          {['general', 'email', 'security', 'academic', 'notification'].map((category) => {
            const categorySettings = getSettingsByCategory(category)
            if (categorySettings.length === 0) return null
            
            return (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getCategoryIcon(category)}
                    {category.charAt(0).toUpperCase() + category.slice(1)} Settings
                  </CardTitle>
                  <CardDescription>
                    Configure {category} related settings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Key</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Public</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categorySettings.map((setting) => (
                        <TableRow key={setting.id}>
                          <TableCell>
                            <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                              {setting.key}
                            </code>
                          </TableCell>
                          <TableCell>{renderSettingValue(setting)}</TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">
                              {setting.description || '-'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{setting.data_type}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={setting.is_public ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                              {setting.is_public ? 'Yes' : 'No'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEdit(setting)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete(setting.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )
          })}
          
          {settings.length === 0 && (
            <Card>
              <CardContent className="text-center py-8 text-muted-foreground">
                No settings found. Create your first setting to get started.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="backups" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Database Backups
              </CardTitle>
              <CardDescription>
                Create and manage database backups
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Button onClick={() => handleCreateBackup('full')}>
                  <Database className="mr-2 h-4 w-4" />
                  Full Backup
                </Button>
                <Button variant="outline" onClick={() => handleCreateBackup('incremental')}>
                  Incremental Backup
                </Button>
                <Button variant="outline" onClick={() => handleCreateBackup('schema')}>
                  Schema Only
                </Button>
              </div>
              
              <Separator />
              
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>File Path</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell>
                        <Badge variant="outline">
                          {backup.backup_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs">{backup.file_path}</code>
                      </TableCell>
                      <TableCell>{formatFileSize(backup.file_size)}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(backup.status)}>
                          {backup.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(backup.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {backups.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No backups found. Create your first backup to get started.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>System Information</CardTitle>
                <CardDescription>Current system status and information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Database Status:</span>
                  <Badge className="bg-green-100 text-green-800">Connected</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Settings:</span>
                  <span className="text-sm font-medium">{settings.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Public Settings:</span>
                  <span className="text-sm font-medium">{settings.filter(s => s.is_public).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Last Backup:</span>
                  <span className="text-sm font-medium">
                    {backups.length > 0 ? formatDate(backups[0].created_at) : 'Never'}
                  </span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common maintenance tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">
                  <Database className="mr-2 h-4 w-4" />
                  Clear Cache
                </Button>
                <Button className="w-full" variant="outline">
                  <Settings className="mr-2 h-4 w-4" />
                  Rebuild Indexes
                </Button>
                <Button className="w-full" variant="outline">
                  <Save className="mr-2 h-4 w-4" />
                  Export Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}