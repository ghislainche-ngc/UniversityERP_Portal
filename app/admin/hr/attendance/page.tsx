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
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Plus, Edit, Trash2, Clock, CalendarIcon, Users, CheckCircle, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface AttendanceRecord {
  id: string
  employee_id: string
  date: string
  check_in_time?: string
  check_out_time?: string
  status: 'present' | 'absent' | 'late' | 'half_day' | 'sick_leave' | 'vacation'
  hours_worked?: number
  notes?: string
  created_at: string
}

interface Employee {
  id: string
  full_name: string
  email: string
  role: string
}

export default function AttendancePage() {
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
      pageTitle="Attendance Management"
    >
      <AttendanceContent />
    </ERPLayout>
  )
}

function AttendanceContent() {
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [formData, setFormData] = useState({
    employee_id: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    check_in_time: '',
    check_out_time: '',
    status: 'present' as 'present' | 'absent' | 'late' | 'half_day' | 'sick_leave' | 'vacation',
    notes: ''
  })

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch attendance records
      const { data: attendanceData, error: attendanceError } = await supabase
        .from('attendance_records')
        .select('*')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })

      if (attendanceError) throw attendanceError

      // Fetch employees
      const { data: employeesData, error: employeesError } = await supabase
        .from('user_profiles')
        .select('id, full_name, email, role')
        .in('role', ['instructor', 'staff'])
        .order('full_name')

      if (employeesError) throw employeesError

      setAttendanceRecords(attendanceData || [])
      setEmployees(employeesData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const calculateHoursWorked = (checkIn: string, checkOut: string) => {
    if (!checkIn || !checkOut) return 0
    
    const checkInTime = new Date(`2000-01-01T${checkIn}`)
    const checkOutTime = new Date(`2000-01-01T${checkOut}`)
    
    const diffMs = checkOutTime.getTime() - checkInTime.getTime()
    const diffHours = diffMs / (1000 * 60 * 60)
    
    return Math.max(0, diffHours)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const hoursWorked = formData.check_in_time && formData.check_out_time 
      ? calculateHoursWorked(formData.check_in_time, formData.check_out_time)
      : 0
    
    const recordData = {
      ...formData,
      hours_worked: hoursWorked
    }
    
    try {
      if (editingRecord) {
        const { error } = await supabase
          .from('attendance_records')
          .update(recordData)
          .eq('id', editingRecord.id)

        if (error) throw error
        toast.success('Attendance record updated successfully')
      } else {
        const { error } = await supabase
          .from('attendance_records')
          .insert([recordData])

        if (error) throw error
        toast.success('Attendance record created successfully')
      }

      setIsDialogOpen(false)
      setEditingRecord(null)
      resetForm()
      fetchData()
    } catch (error) {
      console.error('Error saving attendance record:', error)
      toast.error('Failed to save attendance record')
    }
  }

  const handleEdit = (record: AttendanceRecord) => {
    setEditingRecord(record)
    setFormData({
      employee_id: record.employee_id,
      date: record.date,
      check_in_time: record.check_in_time || '',
      check_out_time: record.check_out_time || '',
      status: record.status,
      notes: record.notes || ''
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this attendance record?')) return

    try {
      const { error } = await supabase
        .from('attendance_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Attendance record deleted successfully')
      fetchData()
    } catch (error) {
      console.error('Error deleting attendance record:', error)
      toast.error('Failed to delete attendance record')
    }
  }

  const resetForm = () => {
    setFormData({
      employee_id: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      check_in_time: '',
      check_out_time: '',
      status: 'present',
      notes: ''
    })
  }

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(e => e.id === employeeId)
    return employee?.full_name || 'Unknown Employee'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800'
      case 'absent': return 'bg-red-100 text-red-800'
      case 'late': return 'bg-yellow-100 text-yellow-800'
      case 'half_day': return 'bg-blue-100 text-blue-800'
      case 'sick_leave': return 'bg-purple-100 text-purple-800'
      case 'vacation': return 'bg-indigo-100 text-indigo-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="h-4 w-4" />
      case 'absent': return <XCircle className="h-4 w-4" />
      case 'late': return <Clock className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const formatTime = (timeString: string) => {
    if (!timeString) return '-'
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const getTodayAttendanceStats = () => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const todayRecords = attendanceRecords.filter(record => record.date === today)
    
    return {
      total: employees.length,
      present: todayRecords.filter(r => r.status === 'present').length,
      absent: todayRecords.filter(r => r.status === 'absent').length,
      late: todayRecords.filter(r => r.status === 'late').length
    }
  }

  const stats = getTodayAttendanceStats()

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance Management</h1>
          <p className="text-muted-foreground">Track and manage employee attendance</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingRecord(null) }}>
              <Plus className="mr-2 h-4 w-4" />
              Record Attendance
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingRecord ? 'Edit Attendance Record' : 'Record New Attendance'}</DialogTitle>
              <DialogDescription>
                {editingRecord ? 'Update attendance information' : 'Record attendance for an employee'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="employee">Employee</Label>
                <Select value={formData.employee_id} onValueChange={(value) => setFormData({ ...formData, employee_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.full_name} - {employee.role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="late">Late</SelectItem>
                    <SelectItem value="half_day">Half Day</SelectItem>
                    <SelectItem value="sick_leave">Sick Leave</SelectItem>
                    <SelectItem value="vacation">Vacation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {(formData.status === 'present' || formData.status === 'late' || formData.status === 'half_day') && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="check_in_time">Check In Time</Label>
                    <Input
                      id="check_in_time"
                      type="time"
                      value={formData.check_in_time}
                      onChange={(e) => setFormData({ ...formData, check_in_time: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="check_out_time">Check Out Time</Label>
                    <Input
                      id="check_out_time"
                      type="time"
                      value={formData.check_out_time}
                      onChange={(e) => setFormData({ ...formData, check_out_time: e.target.value })}
                    />
                  </div>
                </div>
              )}
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Optional notes"
                />
              </div>
              
              {formData.check_in_time && formData.check_out_time && (
                <div className="border-t pt-4">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Hours Worked:</span>
                    <span className="ml-2 font-medium">
                      {calculateHoursWorked(formData.check_in_time, formData.check_out_time).toFixed(2)} hours
                    </span>
                  </div>
                </div>
              )}
              
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingRecord ? 'Update' : 'Record'} Attendance
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.present}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.absent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Late Today</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.late}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>View and manage employee attendance records</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendanceRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <div className="font-medium">{getEmployeeName(record.employee_id)}</div>
                  </TableCell>
                  <TableCell>{formatDate(record.date)}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(record.status)}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(record.status)}
                        {record.status.replace('_', ' ').charAt(0).toUpperCase() + record.status.replace('_', ' ').slice(1)}
                      </div>
                    </Badge>
                  </TableCell>
                  <TableCell>{formatTime(record.check_in_time || '')}</TableCell>
                  <TableCell>{formatTime(record.check_out_time || '')}</TableCell>
                  <TableCell>
                    {record.hours_worked ? `${record.hours_worked.toFixed(2)}h` : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="max-w-32 truncate" title={record.notes}>
                      {record.notes || '-'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(record)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(record.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {attendanceRecords.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No attendance records found. Record your first attendance to get started.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}