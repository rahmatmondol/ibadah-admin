"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { toast } from "sonner"
import { LessonForm } from "@/components/lms/lesson-form"
import { lmsService } from "@/lib/api"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, Loader2 } from "lucide-react"

export default function EditLessonPage() {
  const router = useRouter()
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [lesson, setLesson] = useState<any>(null)

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const result = await lmsService.getLessonById(id as string)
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

    if (id) {
      fetchLesson()
    }
  }, [id, router])

  const onSubmit = async (data: any) => {
    setIsUpdating(true)
    try {
      const result = await lmsService.updateLesson(id as string, data)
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
      <div className="flex justify-center items-center h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Lesson</h1>
          <p className="text-muted-foreground">
            Update the lesson content and settings.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lesson Details</CardTitle>
          <CardDescription>
            Modify the title, content, and ordering for this lesson.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LessonForm 
            initialData={lesson} 
            onSubmit={onSubmit} 
            isLoading={isUpdating} 
          />
        </CardContent>
      </Card>
    </div>
  )
}
