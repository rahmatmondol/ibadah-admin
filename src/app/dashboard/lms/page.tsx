"use client"

import { ChangeEvent, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { 
  Loader2, 
  Plus, 
  BookOpen, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye, 
  ClipboardList,
  Users,
  Upload,
  Download,
  FileSpreadsheet
} from "lucide-react"
import { lmsService } from "@/lib/api"
import { Lesson, LessonsResponse } from "@/types/lms"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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

export default function LmsPage() {
  const router = useRouter()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [validationResult, setValidationResult] = useState<{ valid: any[]; invalid: { row: any; errors: string[] }[] } | null>(null)
  const [isValidationOpen, setIsValidationOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const limit = 20

  const fetchLessons = async () => {
    setIsLoading(true)
    try {
      const result: LessonsResponse = await lmsService.getLessons(page, limit)
      if (result.success) {
        setLessons(result.data.lessons)
      } else {
        toast.error(result.message || "Failed to fetch lessons")
      }
    } catch (error: any) {
      console.error("Error fetching lessons:", error)
      toast.error(error.message || "An error occurred while fetching lessons")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLessons()
  }, [page])

  const handleDelete = async (id: string) => {
    try {
      const result = await lmsService.deleteLesson(id)
      if (result.success) {
        toast.success("Lesson deleted successfully")
        fetchLessons()
      } else {
        toast.error(result.message || "Failed to delete lesson")
      }
    } catch (error: any) {
      console.error("Error deleting lesson:", error)
      toast.error(error.message || "An error occurred while deleting lesson")
    }
  }

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const formData = new FormData()
    formData.append("file", file)

    setIsValidating(true)
    try {
      const result = await lmsService.bulkValidate(formData)
      if (result.success) {
        setValidationResult(result.data)
        setIsValidationOpen(true)
      } else {
        toast.error(result.message || "Failed to validate lessons")
      }
    } catch (error: any) {
      console.error("Error validating lessons:", error)
      toast.error(error.message || "An error occurred during validation")
    } finally {
      setIsValidating(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleConfirmImport = async () => {
    if (!validationResult) return
    setIsConfirming(true)
    try {
      const result = await lmsService.bulkConfirm(validationResult.valid)
      if (result.success) {
        toast.success("Bulk import completed successfully")
        setIsValidationOpen(false)
        setValidationResult(null)
        fetchLessons()
      } else {
        toast.error(result.message || "Failed to import lessons")
      }
    } catch (error: any) {
      console.error("Error confirming import:", error)
      toast.error(error.message || "An error occurred during import")
    } finally {
      setIsConfirming(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await lmsService.exportAll()
      toast.success("Export started")
    } catch (error: any) {
      console.error("Error exporting lessons:", error)
      toast.error("Failed to export lessons")
    } finally {
      setIsExporting(false)
    }
  }

  const handleDownloadExample = async () => {
    try {
      await lmsService.downloadExample()
    } catch (error: any) {
      console.error("Error downloading example:", error)
      toast.error("Failed to download example CSV")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">LMS Management</h1>
          <p className="text-muted-foreground">
            Manage lessons, tests, and user learning tasks.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".csv"
            onChange={handleFileChange}
          />
          <Button variant="outline" onClick={handleDownloadExample}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Example CSV
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export CSV
          </Button>
          <Button variant="outline" onClick={handleImportClick} disabled={isValidating}>
            {isValidating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Validate CSV
          </Button>
          {/* <Button variant="outline" onClick={() => router.push("/dashboard/lms/tasks")}>
            <ClipboardList className="mr-2 h-4 w-4" /> Assign Task
          </Button> */}
          <Button onClick={() => router.push("/dashboard/lms/create")}>
            <Plus className="mr-2 h-4 w-4" /> Add Lesson
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Lessons</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lessons.length}</div>
          </CardContent>
        </Card>
        {/* We can add more stats here later */}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lessons</CardTitle>
          <CardDescription>
            List of all available lessons in the LMS.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Tests</TableHead>
                  <TableHead>Enrollments</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lessons.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No lessons found. Create your first lesson to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  lessons.map((lesson) => (
                    <TableRow key={lesson.id}>
                      <TableCell>{lesson.order}</TableCell>
                      <TableCell className="font-medium">{lesson.title}</TableCell>
                      <TableCell>{lesson._count?.tests || 0}</TableCell>
                      <TableCell>{lesson._count?.enrollments || 0}</TableCell>
                      <TableCell>
                        <Badge variant={lesson.isActive ? "default" : "secondary"}>
                          {lesson.isActive ? "Active" : "Draft"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => router.push(`/dashboard/lms/${lesson.id}`)}>
                              <Eye className="mr-2 h-4 w-4" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => router.push(`/dashboard/lms/${lesson.id}/edit`)}>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  onSelect={(e) => e.preventDefault()}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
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
                                    onClick={() => handleDelete(lesson.id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={isValidationOpen} onOpenChange={setIsValidationOpen}>
        <AlertDialogContent className="max-w-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>CSV Validation Results</AlertDialogTitle>
            <AlertDialogDescription>
              {validationResult ? `${validationResult.valid.length} valid, ${validationResult.invalid.length} invalid` : "No validation results"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="font-medium">Valid Lessons</div>
              <div className="max-h-40 overflow-auto rounded-md border p-3 text-sm">
                {validationResult?.valid?.length ? (
                  validationResult.valid.map((item, index) => (
                    <div key={`valid-${index}`} className="flex items-center justify-between">
                      <span>{item.title || `Row ${index + 1}`}</span>
                      <span className="text-muted-foreground">{item.order ?? ""}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground">No valid lessons</div>
                )}
              </div>
            </div>
            <div className="grid gap-2">
              <div className="font-medium">Invalid Lessons</div>
              <div className="max-h-40 overflow-auto rounded-md border p-3 text-sm">
                {validationResult?.invalid?.length ? (
                  validationResult.invalid.map((item, index) => (
                    <div key={`invalid-${index}`} className="mb-2">
                      <div className="font-medium">{item.row?.title || `Row ${index + 1}`}</div>
                      <div className="text-muted-foreground">{item.errors.join(", ")}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground">No invalid lessons</div>
                )}
              </div>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setValidationResult(null)}>Close</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmImport} disabled={isConfirming || !validationResult?.valid?.length}>
              {isConfirming ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm Import
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
