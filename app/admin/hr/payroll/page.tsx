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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Plus, Edit, Trash2, DollarSign, Calendar, Download, Eye } from 'lucide-react'
import { toast } from 'sonner'

interface PayrollRecord {
  id: string
  employee_id: string
  pay_period_start: string
  pay_period_end: string
  base_salary: number
  overtime_hours: number
  overtime_rate: number
  bonuses: number
  deductions: number
  gross_pay: number
  tax_deductions: number
  net_pay: number
  status: 'draft' | 'processed' | 'paid'
  processed_date?: string
  created_at: string
}

interface Employee {
  id: string
  full_name: string
  email: string
  role: string
  salary?: number
}

export default function PayrollPage() {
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
      pageTitle="Payroll Management"
    >
      <PayrollContent />
    </ERPLayout>
  )
}

function PayrollContent() {
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<PayrollRecord | null>(null)
  const [formData, setFormData] = useState({
    employee_id: '',
    pay_period_start: '',
    pay_period_end: '',
    base_salary: 0,
    overtime_hours: 0,
    overtime_rate: 0,
    bonuses: 0,
    deductions: 0,
    tax_deductions: 0,
    status: 'draft' as 'draft' | 'processed' | 'paid'
  })

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch payroll records
      const { data: payrollData, error: payrollError } = await supabase
        .from('payroll_records')
        .select('*')
        .order('created_at', { ascending: false })

      if (payrollError) throw payrollError

      // Fetch employees
      const { data: employeesData, error: employeesError } = await supabase
        .from('user_profiles')
        .select('id, full_name, email, role, salary')
        .in('role', ['instructor', 'staff'])
        .order('full_name')

      if (employeesError) throw employeesError

      setPayrollRecords(payrollData || [])
      setEmployees(employeesData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const calculatePayroll = () => {
    const overtimePay = formData.overtime_hours * formData.overtime_rate
    const grossPay = formData.base_salary + overtimePay + formData.bonuses
    const netPay = grossPay - formData.deductions - formData.tax_deductions
    
    return {
      gross_pay: grossPay,
      net_pay: netPay
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const calculated = calculatePayroll()
    const recordData = {
      ...formData,
      gross_pay: calculated.gross_pay,
      net_pay: calculated.net_pay,
      processed_date: formData.status === 'processed' ? new Date().toISOString() : null
    }
    
    try {
      if (editingRecord) {
        const { error } = await supabase
          .from('payroll_records')
          .update(recordData)
          .eq('id', editingRecord.id)

        if (error) throw error
        toast.success('Payroll record updated successfully')
      } else {
        const { error } = await supabase
          .from('payroll_records')
          .insert([recordData])

        if (error) throw error
        toast.success('Payroll record created successfully')
      }

      setIsDialogOpen(false)
      setEditingRecord(null)
      resetForm()
      fetchData()
    } catch (error) {
      console.error('Error saving payroll record:', error)
      toast.error('Failed to save payroll record')
    }
  }

  const handleEdit = (record: PayrollRecord) => {
    setEditingRecord(record)
    setFormData({
      employee_id: record.employee_id,
      pay_period_start: record.pay_period_start,
      pay_period_end: record.pay_period_end,
      base_salary: record.base_salary,
      overtime_hours: record.overtime_hours,
      overtime_rate: record.overtime_rate,
      bonuses: record.bonuses,
      deductions: record.deductions,
      tax_deductions: record.tax_deductions,
      status: record.status
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this payroll record?')) return

    try {
      const { error } = await supabase
        .from('payroll_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Payroll record deleted successfully')
      fetchData()
    } catch (error) {
      console.error('Error deleting payroll record:', error)
      toast.error('Failed to delete payroll record')
    }
  }

  const handleEmployeeSelect = (employeeId: string) => {
    const employee = employees.find(e => e.id === employeeId)
    if (employee && employee.salary) {
      setFormData({
        ...formData,
        employee_id: employeeId,
        base_salary: employee.salary
      })
    } else {
      setFormData({
        ...formData,
        employee_id: employeeId
      })
    }
  }

  const resetForm = () => {
    setFormData({
      employee_id: '',
      pay_period_start: '',
      pay_period_end: '',
      base_salary: 0,
      overtime_hours: 0,
      overtime_rate: 0,
      bonuses: 0,
      deductions: 0,
      tax_deductions: 0,
      status: 'draft'
    })
  }

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(e => e.id === employeeId)
    return employee?.full_name || 'Unknown Employee'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800'
      case 'processed': return 'bg-blue-100 text-blue-800'
      case 'paid': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XAF'
    }).format(amount)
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
          <h1 className="text-3xl font-bold tracking-tight">Payroll Management</h1>
          <p className="text-muted-foreground">Manage employee payroll and compensation</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingRecord(null) }}>
              <Plus className="mr-2 h-4 w-4" />
              Create Payroll
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingRecord ? 'Edit Payroll Record' : 'Create New Payroll Record'}</DialogTitle>
              <DialogDescription>
                {editingRecord ? 'Update payroll information' : 'Create a new payroll record for an employee'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="employee">Employee</Label>
                <Select value={formData.employee_id} onValueChange={handleEmployeeSelect}>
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pay_period_start">Pay Period Start</Label>
                  <Input
                    id="pay_period_start"
                    type="date"
                    value={formData.pay_period_start}
                    onChange={(e) => setFormData({ ...formData, pay_period_start: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="pay_period_end">Pay Period End</Label>
                  <Input
                    id="pay_period_end"
                    type="date"
                    value={formData.pay_period_end}
                    onChange={(e) => setFormData({ ...formData, pay_period_end: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="base_salary">Base Salary</Label>
                  <Input
                    id="base_salary"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.base_salary}
                    onChange={(e) => setFormData({ ...formData, base_salary: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="bonuses">Bonuses</Label>
                  <Input
                    id="bonuses"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.bonuses}
                    onChange={(e) => setFormData({ ...formData, bonuses: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="overtime_hours">Overtime Hours</Label>
                  <Input
                    id="overtime_hours"
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.overtime_hours}
                    onChange={(e) => setFormData({ ...formData, overtime_hours: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label htmlFor="overtime_rate">Overtime Rate (per hour)</Label>
                  <Input
                    id="overtime_rate"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.overtime_rate}
                    onChange={(e) => setFormData({ ...formData, overtime_rate: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="deductions">Other Deductions</Label>
                  <Input
                    id="deductions"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.deductions}
                    onChange={(e) => setFormData({ ...formData, deductions: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label htmlFor="tax_deductions">Tax Deductions</Label>
                  <Input
                    id="tax_deductions"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.tax_deductions}
                    onChange={(e) => setFormData({ ...formData, tax_deductions: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value: 'draft' | 'processed' | 'paid') => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="processed">Processed</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Payroll Summary */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Payroll Summary</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Gross Pay:</span>
                    <span className="ml-2 font-medium">{formatCurrency(calculatePayroll().gross_pay)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Net Pay:</span>
                    <span className="ml-2 font-medium text-green-600">{formatCurrency(calculatePayroll().net_pay)}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingRecord ? 'Update' : 'Create'} Payroll
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payroll Records</CardTitle>
          <CardDescription>View and manage employee payroll records</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Pay Period</TableHead>
                <TableHead>Gross Pay</TableHead>
                <TableHead>Deductions</TableHead>
                <TableHead>Net Pay</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payrollRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <div className="font-medium">{getEmployeeName(record.employee_id)}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{formatDate(record.pay_period_start)}</div>
                      <div className="text-muted-foreground">to {formatDate(record.pay_period_end)}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{formatCurrency(record.gross_pay)}</div>
                    <div className="text-xs text-muted-foreground">
                      Base: {formatCurrency(record.base_salary)}
                      {record.bonuses > 0 && ` + Bonus: ${formatCurrency(record.bonuses)}`}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>Tax: {formatCurrency(record.tax_deductions)}</div>
                      {record.deductions > 0 && (
                        <div className="text-muted-foreground">Other: {formatCurrency(record.deductions)}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-green-600">{formatCurrency(record.net_pay)}</div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(record.status)}>
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </Badge>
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
          {payrollRecords.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No payroll records found. Create your first payroll record to get started.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}