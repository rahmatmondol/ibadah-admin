"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { LessonForm, LessonFormValues } from "@/components/lms/lesson-form"
import { lmsService } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Lesson } from "@/types/lms"

export default function EditLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const result = await lmsService.getLessonById(id)
        if (result.success) {
          setLesson(result.data)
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

    fetchLesson()
  }, [id, router])

  const onSubmit = async (data: LessonFormValues) => {
    setIsUpdating(true)
    try {
      const result = await lmsService.updateLesson(id, data)
      if (result.success) {
        toast.success("Lesson updated successfully")
        router.push("/dashboard/lms")
      } else {
        toast.error(result.message || "Failed to update lesson")
      }
    } catch (error: any) {
      console.error("Error updating lesson:", error)
      toast.error(error.message || "An error occurred while updating lesson")
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Lesson</h1>
          <p className="text-muted-foreground">
            Update lesson details and content.
          </p>
        </div>
      </div>

      <div className="bg-card rounded-lg border p-6 shadow-sm">
        {lesson && (
          <LessonForm 
            initialData={{
              title: lesson.title,
              content: lesson.content,
              videoUrl: lesson.videoUrl || "",
              order: lesson.order,
              isActive: lesson.isActive,
            }} 
            onSubmit={onSubmit} 
            isLoading={isUpdating} 
          />
        )}
      </div>
    </div>
  )
}
