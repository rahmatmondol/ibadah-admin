"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { lmsService } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { 
  ArrowLeft, 
  Loader2, 
  Edit, 
  Plus, 
  Trash2, 
  BookOpen, 
  Video, 
  Calendar,
  CheckCircle2,
  HelpCircle,
  Users
} from "lucide-react"
import { Lesson, Test } from "@/types/lms"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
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
} from "@/components/ui/alert-dialog"

export default function LessonDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const [lesson, setLesson] = useState<(Lesson & { tests: Test[] }) | null>(null)
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isEnrollmentsLoading, setIsEnrollmentsLoading] = useState(false)

  const fetchLesson = async () => {
    setIsLoading(true)
    try {
      const result = await lmsService.getLessonById(id)
      if (result.success) {
        setLesson(result.data)
        fetchEnrollments()
      } else {
        toast.error(result.message || "Failed to fetch lesson")
        router.push("/dashboard/lms")
      }
    } catch (error: any) {
      console.error("Error fetching lesson:", error)
      toast.error(error.message || "An error occurred while fetching lesson")
      router.push("/dashboard/lms")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchEnrollments = async () => {
    setIsEnrollmentsLoading(true)
    try {
      const result = await lmsService.getLessonEnrollments(id)
      if (result.success) {
        setEnrollments(result.data)
      }
    } catch (error: any) {
      console.error("Error fetching enrollments:", error)
    } finally {
      setIsEnrollmentsLoading(false)
    }
  }

  useEffect(() => {
    fetchLesson()
  }, [id, router])

  const handleDeleteTest = async (testId: string) => {
    try {
      const result = await lmsService.deleteTest(testId)
      if (result.success) {
        toast.success("Test deleted successfully")
        fetchLesson()
      } else {
        toast.error(result.message || "Failed to delete test")
      }
    } catch (error: any) {
      console.error("Error deleting test:", error)
      toast.error(error.message || "An error occurred while deleting test")
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!lesson) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push("/dashboard/lms")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={lesson.isActive ? "default" : "secondary"}>
                {lesson.isActive ? "Active" : "Draft"}
              </Badge>
              <span className="text-muted-foreground text-sm flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Order: {lesson.order}
              </span>
            </div>
          </div>
        </div>
        <Button onClick={() => router.push(`/dashboard/lms/${lesson.id}/edit`)}>
          <Edit className="mr-2 h-4 w-4" /> Edit Lesson
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent>
              {lesson.videoUrl && (
                <div className="mb-6 aspect-video rounded-lg bg-muted flex items-center justify-center overflow-hidden border">
                  <div className="text-center p-4">
                    <Video className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm font-medium">Video Content Available</p>
                    <a 
                      href={lesson.videoUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline mt-1 block"
                    >
                      {lesson.videoUrl}
                    </a>
                  </div>
                </div>
              )}
              <div 
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: lesson.content }}
              />
            </CardContent>
          </Card>

          <Tabs defaultValue="tests">
            <TabsList>
              <TabsTrigger value="tests" className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4" /> Tests ({lesson.tests?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="enrollments" className="flex items-center gap-2">
                <Users className="h-4 w-4" /> Enrollments ({lesson._count?.enrollments || 0})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="tests" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle>Lesson Tests</CardTitle>
                    <CardDescription>Questions for this lesson.</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => router.push(`/dashboard/lms/tests/create?lessonId=${lesson.id}`)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Test
                  </Button>
                </CardHeader>
                <CardContent>
                  {!lesson.tests || lesson.tests.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No tests added to this lesson yet.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {lesson.tests.map((test) => (
                        <div key={test.id} className="p-4 rounded-lg border bg-card space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-bold text-lg">{test.title}</h3>
                              <p className="text-sm text-muted-foreground">Passing Score: {test.passingScore}%</p>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.push(`/dashboard/lms/tests/${test.id}/edit`)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteTest(test.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="space-y-4 pl-4 border-l-2 border-muted">
                            {test.questions.map((q, qIndex) => (
                              <div key={qIndex} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm">Q{qIndex + 1}.</span>
                                  <p className="font-medium">{q.question}</p>
                                </div>
                                <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {q.options.map((opt, i) => (
                                    <div 
                                      key={i} 
                                      className={`text-sm p-2 rounded border ${i === q.correctAnswer ? 'bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-400' : 'bg-muted/50'}`}
                                    >
                                      <span className="mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
                                      {i === q.correctAnswer && <CheckCircle2 className="inline-block ml-2 h-3 w-3" />}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="enrollments" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>User Enrollments</CardTitle>
                  <CardDescription>Users who have started or completed this lesson.</CardDescription>
                </CardHeader>
                <CardContent>
                  {isEnrollmentsLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : enrollments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No users enrolled in this lesson yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {enrollments.map((enrollment) => (
                        <div key={enrollment.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center overflow-hidden border">
                              {enrollment.user.profilePicture ? (
                                <img src={enrollment.user.profilePicture} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <Users className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">{enrollment.user.firstName} {enrollment.user.lastName}</p>
                              <p className="text-xs text-muted-foreground">{enrollment.user.email}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge variant={
                              enrollment.status === 'COMPLETED' ? 'default' : 
                              enrollment.status === 'IN_PROGRESS' ? 'outline' : 'secondary'
                            }>
                              {enrollment.status}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground">
                              {enrollment.progress}% progress
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center pb-2 border-bottom">
                <span className="text-muted-foreground text-sm">Status</span>
                <Badge variant={lesson.isActive ? "default" : "secondary"}>
                  {lesson.isActive ? "Active" : "Draft"}
                </Badge>
              </div>
              <div className="flex justify-between items-center pb-2 border-bottom">
                <span className="text-muted-foreground text-sm">Total Tests</span>
                <span className="font-medium">{lesson.tests?.length || 0}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-bottom">
                <span className="text-muted-foreground text-sm">Enrollments</span>
                <span className="font-medium">{lesson._count?.enrollments || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">Created</span>
                <span className="font-medium text-xs">
                  {new Date(lesson.createdAt).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button variant="outline" className="justify-start w-full">
                <HelpCircle className="mr-2 h-4 w-4" /> Manage Tests
              </Button>
              <Button variant="outline" className="justify-start w-full">
                <Users className="mr-2 h-4 w-4" /> View Students
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="justify-start w-full text-destructive hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" /> Delete Lesson
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete the lesson and all associated tests.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
