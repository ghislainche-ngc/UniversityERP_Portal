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
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Search, FileText, Download, Eye, Edit, Trash2, GraduationCap, BookOpen, Calendar, Award, Plus } from 'lucide-react'
import { toast } from 'sonner'

interface Student {
  id: string
  student_id: string
  full_name: string
  email: string
  phone?: string
  date_of_birth?: string
  enrollment_date: string
  graduation_date?: string
  status: 'active' | 'graduated' | 'suspended' | 'withdrawn'
  department_id: string
  department_name?: string
  current_semester: number
  gpa: number
  total_credits: number
  created_at: string
}

interface AcademicRecord {
  id: string
  student_id: string
  course_id: string
  course_code: string
  course_name: string
  semester: string
  year: number
  credits: number
  grade: string
  grade_points: number
  status: 'completed' | 'in_progress' | 'failed' | 'withdrawn'
  instructor_name?: string
  recorded_at: string
}

interface Transcript {
  student: Student
  records: AcademicRecord[]
  semester_gpas: { semester: string; gpa: number; credits: number }[]
  cumulative_gpa: number
  total_credits: number
  generated_at: string
}

interface Department {
  id: string
  name: string
}

export default function AcademicRecordsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        setUser({ ...user, profile })
      }
      setLoading(false)
    }
    getUser()
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Please log in to access this page.</div>
  }

  return (
    <ERPLayout 
      userRole={user.profile?.role || 'admin'} 
      userName={user.profile?.full_name || user.email} 
      userEmail={user.email}
      pageTitle="Academic Records Management"
    >
      <AcademicRecordsContent />
    </ERPLayout>
  )
}

function AcademicRecordsContent() {
  const [students, setStudents] = useState<Student[]>([])
  const [academicRecords, setAcademicRecords] = useState<AcademicRecord[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [selectedTranscript, setSelectedTranscript] = useState<Transcript | null>(null)
  const [isRecordDialogOpen, setIsRecordDialogOpen] = useState(false)
  const [isTranscriptDialogOpen, setIsTranscriptDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('students')
  const [filterDepartment, setFilterDepartment] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  
  const [recordForm, setRecordForm] = useState({
    student_id: '',
    course_code: '',
    course_name: '',
    semester: '',
    year: new Date().getFullYear(),
    credits: 3,
    grade: '',
    status: 'completed' as const,
    instructor_name: ''
  })

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Fetch departments
      const { data: departmentsData } = await supabase
        .from('departments')
        .select('id, name')
        .order('name')
      
      // For demo purposes, create mock data
      const mockDepartments: Department[] = [
        { id: 'cs', name: 'Computer Science' },
        { id: 'math', name: 'Mathematics' },
        { id: 'eng', name: 'English' },
        { id: 'phys', name: 'Physics' }
      ]

      const mockStudents: Student[] = [
        {
          id: 'std001',
          student_id: 'CS2021001',
          full_name: 'John Doe',
          email: 'john.doe@university.edu',
          phone: '+1234567890',
          date_of_birth: '2000-05-15',
          enrollment_date: '2021-09-01',
          status: 'active',
          department_id: 'cs',
          department_name: 'Computer Science',
          current_semester: 6,
          gpa: 3.75,
          total_credits: 90,
          created_at: '2021-09-01T10:00:00Z'
        },
        {
          id: 'std002',
          student_id: 'CS2021002',
          full_name: 'Jane Smith',
          email: 'jane.smith@university.edu',
          phone: '+1234567891',
          date_of_birth: '2001-03-22',
          enrollment_date: '2021-09-01',
          status: 'active',
          department_id: 'cs',
          department_name: 'Computer Science',
          current_semester: 6,
          gpa: 3.92,
          total_credits: 95,
          created_at: '2021-09-01T10:00:00Z'
        },
        {
          id: 'std003',
          student_id: 'MATH2020001',
          full_name: 'Bob Johnson',
          email: 'bob.johnson@university.edu',
          enrollment_date: '2020-09-01',
          graduation_date: '2024-05-15',
          status: 'graduated',
          department_id: 'math',
          department_name: 'Mathematics',
          current_semester: 8,
          gpa: 3.85,
          total_credits: 120,
          created_at: '2020-09-01T10:00:00Z'
        }
      ]

      const mockRecords: AcademicRecord[] = [
        {
          id: '1',
          student_id: 'std001',
          course_id: 'cs101',
          course_code: 'CS101',
          course_name: 'Introduction to Computer Science',
          semester: 'Fall',
          year: 2021,
          credits: 3,
          grade: 'A',
          grade_points: 4.0,
          status: 'completed',
          instructor_name: 'Dr. Smith',
          recorded_at: '2021-12-15T10:00:00Z'
        },
        {
          id: '2',
          student_id: 'std001',
          course_code: 'CS102',
          course_name: 'Data Structures',
          semester: 'Spring',
          year: 2022,
          credits: 4,
          grade: 'A-',
          grade_points: 3.7,
          status: 'completed',
          instructor_name: 'Dr. Johnson',
          recorded_at: '2022-05-15T10:00:00Z'
        },
        {
          id: '3',
          student_id: 'std002',
          course_code: 'CS101',
          course_name: 'Introduction to Computer Science',
          semester: 'Fall',
          year: 2021,
          credits: 3,
          grade: 'A+',
          grade_points: 4.0,
          status: 'completed',
          instructor_name: 'Dr. Smith',
          recorded_at: '2021-12-15T10:00:00Z'
        }
      ]

      setDepartments(departmentsData || mockDepartments)
      setStudents(mockStudents)
      setAcademicRecords(mockRecords)
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateRecord = async () => {
    try {
      const gradePoints = getGradePoints(recordForm.grade)
      
      const newRecord: AcademicRecord = {
        id: Date.now().toString(),
        course_id: recordForm.course_code.toLowerCase(),
        ...recordForm,
        grade_points: gradePoints,
        recorded_at: new Date().toISOString()
      }
      
      setAcademicRecords([...academicRecords, newRecord])
      setIsRecordDialogOpen(false)
      setRecordForm({
        student_id: '',
        course_code: '',
        course_name: '',
        semester: '',
        year: new Date().getFullYear(),
        credits: 3,
        grade: '',
        status: 'completed',
        instructor_name: ''
      })
      toast.success('Academic record added successfully')
    } catch (error) {
      console.error('Error creating record:', error)
      toast.error('Failed to create record')
    }
  }

  const generateTranscript = (student: Student) => {
    const studentRecords = academicRecords.filter(r => r.student_id === student.id)
    
    // Calculate semester GPAs
    const semesterMap = new Map<string, { totalPoints: number; totalCredits: number }>()
    
    studentRecords.forEach(record => {
      const semesterKey = `${record.semester} ${record.year}`
      const existing = semesterMap.get(semesterKey) || { totalPoints: 0, totalCredits: 0 }
      
      existing.totalPoints += record.grade_points * record.credits
      existing.totalCredits += record.credits
      
      semesterMap.set(semesterKey, existing)
    })
    
    const semester_gpas = Array.from(semesterMap.entries()).map(([semester, data]) => ({
      semester,
      gpa: data.totalCredits > 0 ? data.totalPoints / data.totalCredits : 0,
      credits: data.totalCredits
    }))
    
    // Calculate cumulative GPA
    const totalPoints = studentRecords.reduce((sum, record) => sum + (record.grade_points * record.credits), 0)
    const totalCredits = studentRecords.reduce((sum, record) => sum + record.credits, 0)
    const cumulative_gpa = totalCredits > 0 ? totalPoints / totalCredits : 0
    
    const transcript: Transcript = {
      student,
      records: studentRecords,
      semester_gpas,
      cumulative_gpa,
      total_credits: totalCredits,
      generated_at: new Date().toISOString()
    }
    
    setSelectedTranscript(transcript)
    setIsTranscriptDialogOpen(true)
  }

  const getGradePoints = (grade: string): number => {
    const gradeMap: Record<string, number> = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'F': 0.0
    }
    return gradeMap[grade] || 0.0
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      active: 'default',
      graduated: 'secondary',
      suspended: 'destructive',
      withdrawn: 'destructive'
    }
    return <Badge variant={variants[status] || 'default'}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
  }

  const getGradeBadge = (grade: string) => {
    const isGood = ['A+', 'A', 'A-', 'B+', 'B'].includes(grade)
    return (
      <Badge variant={isGood ? 'default' : grade === 'F' ? 'destructive' : 'secondary'}>
        {grade}
      </Badge>
    )
  }

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDepartment = filterDepartment === 'all' || student.department_id === filterDepartment
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus
    
    return matchesSearch && matchesDepartment && matchesStatus
  })

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academic Records Management</h1>
          <p className="text-muted-foreground">Manage student academic records and transcripts</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="students" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            Students
          </TabsTrigger>
          <TabsTrigger value="records" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Academic Records
          </TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={filterDepartment} onValueChange={setFilterDepartment}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="graduated">Graduated</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="withdrawn">Withdrawn</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Student Records</CardTitle>
              <CardDescription>View and manage student academic information</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>GPA</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={`/placeholder-user.jpg`} />
                            <AvatarFallback>
                              {student.full_name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{student.full_name}</div>
                            <div className="text-sm text-muted-foreground">{student.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{student.student_id}</TableCell>
                      <TableCell>{student.department_name}</TableCell>
                      <TableCell>{student.current_semester}</TableCell>
                      <TableCell>
                        <Badge variant={student.gpa >= 3.5 ? 'default' : student.gpa >= 3.0 ? 'secondary' : 'destructive'}>
                          {student.gpa.toFixed(2)}
                        </Badge>
                      </TableCell>
                      <TableCell>{student.total_credits}</TableCell>
                      <TableCell>{getStatusBadge(student.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => generateTranscript(student)}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="records" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Academic Records</h2>
            <Dialog open={isRecordDialogOpen} onOpenChange={setIsRecordDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Record
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add Academic Record</DialogTitle>
                  <DialogDescription>
                    Add a new academic record for a student
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="student">Student</Label>
                      <Select value={recordForm.student_id} onValueChange={(value) => setRecordForm({ ...recordForm, student_id: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select student" />
                        </SelectTrigger>
                        <SelectContent>
                          {students.map((student) => (
                            <SelectItem key={student.id} value={student.id}>
                              {student.full_name} ({student.student_id})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="course_code">Course Code</Label>
                      <Input
                        id="course_code"
                        value={recordForm.course_code}
                        onChange={(e) => setRecordForm({ ...recordForm, course_code: e.target.value })}
                        placeholder="e.g., CS101"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="course_name">Course Name</Label>
                    <Input
                      id="course_name"
                      value={recordForm.course_name}
                      onChange={(e) => setRecordForm({ ...recordForm, course_name: e.target.value })}
                      placeholder="Enter course name"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="semester">Semester</Label>
                      <Select value={recordForm.semester} onValueChange={(value) => setRecordForm({ ...recordForm, semester: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select semester" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Fall">Fall</SelectItem>
                          <SelectItem value="Spring">Spring</SelectItem>
                          <SelectItem value="Summer">Summer</SelectItem>
                          <SelectItem value="Winter">Winter</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="year">Year</Label>
                      <Input
                        id="year"
                        type="number"
                        value={recordForm.year}
                        onChange={(e) => setRecordForm({ ...recordForm, year: parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="credits">Credits</Label>
                      <Input
                        id="credits"
                        type="number"
                        value={recordForm.credits}
                        onChange={(e) => setRecordForm({ ...recordForm, credits: parseInt(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="grade">Grade</Label>
                      <Select value={recordForm.grade} onValueChange={(value) => setRecordForm({ ...recordForm, grade: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A+">A+</SelectItem>
                          <SelectItem value="A">A</SelectItem>
                          <SelectItem value="A-">A-</SelectItem>
                          <SelectItem value="B+">B+</SelectItem>
                          <SelectItem value="B">B</SelectItem>
                          <SelectItem value="B-">B-</SelectItem>
                          <SelectItem value="C+">C+</SelectItem>
                          <SelectItem value="C">C</SelectItem>
                          <SelectItem value="C-">C-</SelectItem>
                          <SelectItem value="D+">D+</SelectItem>
                          <SelectItem value="D">D</SelectItem>
                          <SelectItem value="F">F</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instructor">Instructor</Label>
                      <Input
                        id="instructor"
                        value={recordForm.instructor_name}
                        onChange={(e) => setRecordForm({ ...recordForm, instructor_name: e.target.value })}
                        placeholder="Instructor name"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsRecordDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateRecord}>
                    Add Record
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Academic Records</CardTitle>
              <CardDescription>View and manage all student academic records</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Instructor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {academicRecords.map((record) => {
                    const student = students.find(s => s.id === record.student_id)
                    return (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{student?.full_name || 'Unknown'}</div>
                            <div className="text-sm text-muted-foreground">{student?.student_id}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{record.course_code}</div>
                            <div className="text-sm text-muted-foreground">{record.course_name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {record.semester} {record.year}
                          </div>
                        </TableCell>
                        <TableCell>{record.credits}</TableCell>
                        <TableCell>{getGradeBadge(record.grade)}</TableCell>
                        <TableCell>{record.instructor_name || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'completed' ? 'default' : 'secondary'}>
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Transcript Dialog */}
      <Dialog open={isTranscriptDialogOpen} onOpenChange={setIsTranscriptDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Official Transcript - {selectedTranscript?.student.full_name}
            </DialogTitle>
            <DialogDescription>
              Complete academic record and transcript
            </DialogDescription>
          </DialogHeader>
          {selectedTranscript && (
            <div className="space-y-6">
              {/* Student Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Student Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Name</Label>
                    <p>{selectedTranscript.student.full_name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Student ID</Label>
                    <p>{selectedTranscript.student.student_id}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Department</Label>
                    <p>{selectedTranscript.student.department_name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Enrollment Date</Label>
                    <p>{new Date(selectedTranscript.student.enrollment_date).toLocaleDateString()}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Academic Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Academic Summary</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <Label className="text-sm font-medium">Cumulative GPA</Label>
                    <p className="text-2xl font-bold">{selectedTranscript.cumulative_gpa.toFixed(2)}</p>
                  </div>
                  <div className="text-center">
                    <Label className="text-sm font-medium">Total Credits</Label>
                    <p className="text-2xl font-bold">{selectedTranscript.total_credits}</p>
                  </div>
                  <div className="text-center">
                    <Label className="text-sm font-medium">Status</Label>
                    <p className="text-lg font-semibold">{getStatusBadge(selectedTranscript.student.status)}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Course Records */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Course Records</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Course</TableHead>
                        <TableHead>Semester</TableHead>
                        <TableHead>Credits</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Points</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedTranscript.records.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{record.course_code}</div>
                              <div className="text-sm text-muted-foreground">{record.course_name}</div>
                            </div>
                          </TableCell>
                          <TableCell>{record.semester} {record.year}</TableCell>
                          <TableCell>{record.credits}</TableCell>
                          <TableCell>{getGradeBadge(record.grade)}</TableCell>
                          <TableCell>{record.grade_points.toFixed(1)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsTranscriptDialogOpen(false)}>
              Close
            </Button>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}