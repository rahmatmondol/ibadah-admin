"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
import { ChevronLeft } from "lucide-react"

export default function CreateLessonPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      const result = await lmsService.createLesson(data)
      if (result.success) {
        toast.success("Lesson created successfully")
        router.push("/dashboard/lms")
      } else {
        toast.error(result.message || "Failed to create lesson")
      }
    } catch (error: any) {
      console.error("Error creating lesson:", error)
      toast.error(error.message || "An error occurred while creating lesson")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Lesson</h1>
          <p className="text-muted-foreground">
            Add a new educational lesson to the platform.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lesson Details</CardTitle>
          <CardDescription>
            Provide the title, content, and ordering for the new lesson.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LessonForm onSubmit={onSubmit} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  )
}
