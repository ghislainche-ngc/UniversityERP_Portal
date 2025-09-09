'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ERPLayout } from '@/components/erp-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, Calendar } from 'lucide-react'
import { toast } from 'sonner'

interface Semester {
  id: string
  name: string
  year: number
  start_date: string
  end_date: string
  is_active: boolean
  registration_start: string
  registration_end: string
  created_at: string
}

export default function SemestersPage() {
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
      pageTitle="Semesters Management"
    >
      <SemestersContent />
    </ERPLayout>
  )
}

function SemestersContent() {
  const [semesters, setSemesters] = useState<Semester[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null)
  const [formData, setFormData] = useState({
    name: 'Fall',
    year: new Date().getFullYear(),
    start_date: '',
    end_date: '',
    is_active: false,
    registration_start: '',
    registration_end: ''
  })

  const supabase = createClient()

  useEffect(() => {
    fetchSemesters()
  }, [])

  const fetchSemesters = async () => {
    try {
      const { data, error } = await supabase
        .from('semesters')
        .select('*')
        .order('year', { ascending: false })
        .order('name')

      if (error) throw error
      setSemesters(data || [])
    } catch (error) {
      console.error('Error fetching semesters:', error)
      toast.error('Failed to load semesters')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      if (editingSemester) {
        const { error } = await supabase
          .from('semesters')
          .update(formData)
          .eq('id', editingSemester.id)

        if (error) throw error
        toast.success('Semester updated successfully')
      } else {
        const { error } = await supabase
          .from('semesters')
          .insert([formData])

        if (error) throw error
        toast.success('Semester created successfully')
      }

      setIsDialogOpen(false)
      setEditingSemester(null)
      resetForm()
      fetchSemesters()
    } catch (error) {
      console.error('Error saving semester:', error)
      toast.error('Failed to save semester')
    }
  }

  const handleEdit = (semester: Semester) => {
    setEditingSemester(semester)
    setFormData({
      name: semester.name,
      year: semester.year,
      start_date: semester.start_date,
      end_date: semester.end_date,
      is_active: semester.is_active,
      registration_start: semester.registration_start,
      registration_end: semester.registration_end
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this semester?')) return

    try {
      const { error } = await supabase
        .from('semesters')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Semester deleted successfully')
      fetchSemesters()
    } catch (error) {
      console.error('Error deleting semester:', error)
      toast.error('Failed to delete semester')
    }
  }

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('semesters')
        .update({ is_active: !currentStatus })
        .eq('id', id)

      if (error) throw error
      toast.success(`Semester ${!currentStatus ? 'activated' : 'deactivated'} successfully`)
      fetchSemesters()
    } catch (error) {
      console.error('Error updating semester status:', error)
      toast.error('Failed to update semester status')
    }
  }

  const resetForm = () => {
    setFormData({
      name: 'Fall',
      year: new Date().getFullYear(),
      start_date: '',
      end_date: '',
      is_active: false,
      registration_start: '',
      registration_end: ''
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Semesters</h1>
          <p className="text-muted-foreground">Manage academic semesters and registration periods</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingSemester(null) }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Semester
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingSemester ? 'Edit Semester' : 'Add New Semester'}</DialogTitle>
              <DialogDescription>
                {editingSemester ? 'Update semester information' : 'Create a new semester in the system'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Semester Name</Label>
                  <Select value={formData.name} onValueChange={(value) => setFormData({ ...formData, name: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fall">Fall</SelectItem>
                      <SelectItem value="Spring">Spring</SelectItem>
                      <SelectItem value="Summer">Summer</SelectItem>
                      <SelectItem value="Winter">Winter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    min="2020"
                    max="2030"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="registration_start">Registration Start</Label>
                  <Input
                    id="registration_start"
                    type="date"
                    value={formData.registration_start}
                    onChange={(e) => setFormData({ ...formData, registration_start: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="registration_end">Registration End</Label>
                  <Input
                    id="registration_end"
                    type="date"
                    value={formData.registration_end}
                    onChange={(e) => setFormData({ ...formData, registration_end: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  id="is_active"
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="is_active">Active Semester</Label>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSemester ? 'Update' : 'Create'} Semester
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Semesters</CardTitle>
          <CardDescription>Manage academic semesters and their schedules</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Semester</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Registration Period</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {semesters.map((semester) => (
                <TableRow key={semester.id}>
                  <TableCell className="font-medium">{semester.name}</TableCell>
                  <TableCell>{semester.year}</TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Calendar className="mr-1 h-3 w-3" />
                      {formatDate(semester.start_date)} - {formatDate(semester.end_date)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {formatDate(semester.registration_start)} - {formatDate(semester.registration_end)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={semester.is_active ? "default" : "secondary"}
                      className="cursor-pointer"
                      onClick={() => toggleActive(semester.id, semester.is_active)}
                    >
                      {semester.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(semester)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(semester.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {semesters.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No semesters found. Create your first semester to get started.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}