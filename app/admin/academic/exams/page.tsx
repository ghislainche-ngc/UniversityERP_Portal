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
import { Plus, Edit, Trash2, FileText, GraduationCap, Calendar, Clock } from 'lucide-react'
import { toast } from 'sonner'

interface Exam {
  id: string
  title: string
  course_id: string
  course_name?: string
  exam_type: 'quiz' | 'midterm' | 'final' | 'project'
  exam_date: string
  duration_minutes: number
  total_marks: number
  instructions?: string
  status: 'draft' | 'published' | 'completed'
  created_at: string
}

interface Grade {
  id: string
  exam_id: string
  student_id: string
  student_name?: string
  marks_obtained: number
  total_marks: number
  percentage: number
  grade: string
  remarks?: string
  graded_at: string
}

interface Course {
  id: string
  name: string
  code: string
}

interface Student {
  id: string
  full_name: string
  student_id: string
}

export default function ExamsGradesPage() {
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
      pageTitle="Exams & Grades Management"
    >
      <ExamsGradesContent />
    </ERPLayout>
  )
}

function ExamsGradesContent() {
  const [exams, setExams] = useState<Exam[]>([])
  const [grades, setGrades] = useState<Grade[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [isExamDialogOpen, setIsExamDialogOpen] = useState(false)
  const [isGradeDialogOpen, setIsGradeDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('exams')
  
  const [examForm, setExamForm] = useState({
    title: '',
    course_id: '',
    exam_type: 'quiz' as const,
    exam_date: '',
    duration_minutes: 60,
    total_marks: 100,
    instructions: '',
    status: 'draft' as const
  })

  const [gradeForm, setGradeForm] = useState({
    exam_id: '',
    student_id: '',
    marks_obtained: 0,
    remarks: ''
  })

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Fetch courses
      const { data: coursesData } = await supabase
        .from('courses')
        .select('id, name, code')
        .order('name')
      
      // Fetch students
      const { data: studentsData } = await supabase
        .from('user_profiles')
        .select('id, full_name, student_id')
        .eq('role', 'student')
        .order('full_name')
      
      // For demo purposes, create mock data
      const mockExams: Exam[] = [
        {
          id: '1',
          title: 'Midterm Examination',
          course_id: 'cs101',
          course_name: 'Introduction to Computer Science',
          exam_type: 'midterm',
          exam_date: '2024-03-15',
          duration_minutes: 120,
          total_marks: 100,
          instructions: 'Answer all questions. Use of calculators is not allowed.',
          status: 'published',
          created_at: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          title: 'Final Project Presentation',
          course_id: 'cs102',
          course_name: 'Data Structures',
          exam_type: 'project',
          exam_date: '2024-04-20',
          duration_minutes: 30,
          total_marks: 150,
          instructions: 'Present your final project in 30 minutes.',
          status: 'draft',
          created_at: '2024-01-20T14:00:00Z'
        }
      ]

      const mockGrades: Grade[] = [
        {
          id: '1',
          exam_id: '1',
          student_id: 'std001',
          student_name: 'John Doe',
          marks_obtained: 85,
          total_marks: 100,
          percentage: 85,
          grade: 'A',
          remarks: 'Excellent performance',
          graded_at: '2024-03-16T10:00:00Z'
        },
        {
          id: '2',
          exam_id: '1',
          student_id: 'std002',
          student_name: 'Jane Smith',
          marks_obtained: 92,
          total_marks: 100,
          percentage: 92,
          grade: 'A+',
          remarks: 'Outstanding work',
          graded_at: '2024-03-16T10:30:00Z'
        }
      ]

      setCourses(coursesData || [])
      setStudents(studentsData || [])
      setExams(mockExams)
      setGrades(mockGrades)
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateExam = async () => {
    try {
      // In a real implementation, this would save to the database
      const newExam: Exam = {
        id: Date.now().toString(),
        ...examForm,
        course_name: courses.find(c => c.id === examForm.course_id)?.name || '',
        created_at: new Date().toISOString()
      }
      
      setExams([...exams, newExam])
      setIsExamDialogOpen(false)
      setExamForm({
        title: '',
        course_id: '',
        exam_type: 'quiz',
        exam_date: '',
        duration_minutes: 60,
        total_marks: 100,
        instructions: '',
        status: 'draft'
      })
      toast.success('Exam created successfully')
    } catch (error) {
      console.error('Error creating exam:', error)
      toast.error('Failed to create exam')
    }
  }

  const handleCreateGrade = async () => {
    try {
      const exam = exams.find(e => e.id === gradeForm.exam_id)
      const student = students.find(s => s.id === gradeForm.student_id)
      
      if (!exam || !student) {
        toast.error('Invalid exam or student selection')
        return
      }

      const percentage = (gradeForm.marks_obtained / exam.total_marks) * 100
      const grade = getLetterGrade(percentage)
      
      const newGrade: Grade = {
        id: Date.now().toString(),
        exam_id: gradeForm.exam_id,
        student_id: gradeForm.student_id,
        student_name: student.full_name,
        marks_obtained: gradeForm.marks_obtained,
        total_marks: exam.total_marks,
        percentage,
        grade,
        remarks: gradeForm.remarks,
        graded_at: new Date().toISOString()
      }
      
      setGrades([...grades, newGrade])
      setIsGradeDialogOpen(false)
      setGradeForm({
        exam_id: '',
        student_id: '',
        marks_obtained: 0,
        remarks: ''
      })
      toast.success('Grade recorded successfully')
    } catch (error) {
      console.error('Error recording grade:', error)
      toast.error('Failed to record grade')
    }
  }

  const getLetterGrade = (percentage: number): string => {
    if (percentage >= 90) return 'A+'
    if (percentage >= 85) return 'A'
    if (percentage >= 80) return 'A-'
    if (percentage >= 75) return 'B+'
    if (percentage >= 70) return 'B'
    if (percentage >= 65) return 'B-'
    if (percentage >= 60) return 'C+'
    if (percentage >= 55) return 'C'
    if (percentage >= 50) return 'C-'
    return 'F'
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      draft: 'secondary',
      published: 'default',
      completed: 'destructive'
    }
    return <Badge variant={variants[status] || 'default'}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
  }

  const getExamTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      quiz: 'bg-blue-100 text-blue-800',
      midterm: 'bg-orange-100 text-orange-800',
      final: 'bg-red-100 text-red-800',
      project: 'bg-green-100 text-green-800'
    }
    return (
      <Badge className={colors[type] || 'bg-gray-100 text-gray-800'}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    )
  }

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exams & Grades Management</h1>
          <p className="text-muted-foreground">Manage examinations and student grades</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="exams" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Exams
          </TabsTrigger>
          <TabsTrigger value="grades" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            Grades
          </TabsTrigger>
        </TabsList>

        <TabsContent value="exams" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Examinations</h2>
            <Dialog open={isExamDialogOpen} onOpenChange={setIsExamDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Exam
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Exam</DialogTitle>
                  <DialogDescription>
                    Set up a new examination for your course
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Exam Title</Label>
                      <Input
                        id="title"
                        value={examForm.title}
                        onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                        placeholder="Enter exam title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="course">Course</Label>
                      <Select value={examForm.course_id} onValueChange={(value) => setExamForm({ ...examForm, course_id: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select course" />
                        </SelectTrigger>
                        <SelectContent>
                          {courses.map((course) => (
                            <SelectItem key={course.id} value={course.id}>
                              {course.code} - {course.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="exam_type">Exam Type</Label>
                      <Select value={examForm.exam_type} onValueChange={(value: any) => setExamForm({ ...examForm, exam_type: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="quiz">Quiz</SelectItem>
                          <SelectItem value="midterm">Midterm</SelectItem>
                          <SelectItem value="final">Final</SelectItem>
                          <SelectItem value="project">Project</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="exam_date">Exam Date</Label>
                      <Input
                        id="exam_date"
                        type="date"
                        value={examForm.exam_date}
                        onChange={(e) => setExamForm({ ...examForm, exam_date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={examForm.duration_minutes}
                        onChange={(e) => setExamForm({ ...examForm, duration_minutes: parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="total_marks">Total Marks</Label>
                      <Input
                        id="total_marks"
                        type="number"
                        value={examForm.total_marks}
                        onChange={(e) => setExamForm({ ...examForm, total_marks: parseInt(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea
                      id="instructions"
                      value={examForm.instructions}
                      onChange={(e) => setExamForm({ ...examForm, instructions: e.target.value })}
                      placeholder="Enter exam instructions"
                      rows={3}
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsExamDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateExam}>
                    Create Exam
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Examinations</CardTitle>
              <CardDescription>Manage and monitor all examinations</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Total Marks</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exams.map((exam) => (
                    <TableRow key={exam.id}>
                      <TableCell className="font-medium">{exam.title}</TableCell>
                      <TableCell>{exam.course_name}</TableCell>
                      <TableCell>{getExamTypeBadge(exam.exam_type)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {new Date(exam.exam_date).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          {exam.duration_minutes} min
                        </div>
                      </TableCell>
                      <TableCell>{exam.total_marks}</TableCell>
                      <TableCell>{getStatusBadge(exam.status)}</TableCell>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grades" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Grade Management</h2>
            <Dialog open={isGradeDialogOpen} onOpenChange={setIsGradeDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Record Grade
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record Student Grade</DialogTitle>
                  <DialogDescription>
                    Enter grade information for a student
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="exam_select">Exam</Label>
                    <Select value={gradeForm.exam_id} onValueChange={(value) => setGradeForm({ ...gradeForm, exam_id: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select exam" />
                      </SelectTrigger>
                      <SelectContent>
                        {exams.map((exam) => (
                          <SelectItem key={exam.id} value={exam.id}>
                            {exam.title} - {exam.course_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="student_select">Student</Label>
                    <Select value={gradeForm.student_id} onValueChange={(value) => setGradeForm({ ...gradeForm, student_id: value })}>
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
                    <Label htmlFor="marks">Marks Obtained</Label>
                    <Input
                      id="marks"
                      type="number"
                      value={gradeForm.marks_obtained}
                      onChange={(e) => setGradeForm({ ...gradeForm, marks_obtained: parseInt(e.target.value) || 0 })}
                      placeholder="Enter marks"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="remarks">Remarks (Optional)</Label>
                    <Textarea
                      id="remarks"
                      value={gradeForm.remarks}
                      onChange={(e) => setGradeForm({ ...gradeForm, remarks: e.target.value })}
                      placeholder="Enter any remarks"
                      rows={2}
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsGradeDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateGrade}>
                    Record Grade
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Student Grades</CardTitle>
              <CardDescription>View and manage all student grades</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Exam</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Remarks</TableHead>
                    <TableHead>Graded Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grades.map((grade) => (
                    <TableRow key={grade.id}>
                      <TableCell className="font-medium">{grade.student_name}</TableCell>
                      <TableCell>
                        {exams.find(e => e.id === grade.exam_id)?.title || 'Unknown Exam'}
                      </TableCell>
                      <TableCell>
                        {grade.marks_obtained}/{grade.total_marks}
                      </TableCell>
                      <TableCell>{grade.percentage.toFixed(1)}%</TableCell>
                      <TableCell>
                        <Badge variant={grade.percentage >= 60 ? 'default' : 'destructive'}>
                          {grade.grade}
                        </Badge>
                      </TableCell>
                      <TableCell>{grade.remarks || '-'}</TableCell>
                      <TableCell>{new Date(grade.graded_at).toLocaleDateString()}</TableCell>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}