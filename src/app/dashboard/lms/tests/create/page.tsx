"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { TestForm } from "@/components/lms/test-form"
import { lmsService } from "@/lib/api"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"

function CreateTestContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const lessonId = searchParams.get("lessonId")
  const [isLoading, setIsLoading] = useState(false)

  if (!lessonId) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive font-medium">Error: Lesson ID is missing.</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/dashboard/lms")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to LMS
          </Button>
        </CardContent>
      </Card>
    )
  }

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      const payload = {
        ...data,
        questions: data.questions.map((question: { correctAnswer: number }) => ({
          ...question,
          correctAnswer: Number(question.correctAnswer) - 1
        }))
      }
      const result = await lmsService.createTest(lessonId, payload)
      if (result.success) {
        toast.success("Test created successfully")
        router.push(`/dashboard/lms/${lessonId}`)
      } else {
        toast.error(result.message || "Failed to create test")
      }
    } catch (error: any) {
      console.error("Error creating test:", error)
      toast.error(error.message || "An error occurred while creating test")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Test</h1>
          <p className="text-muted-foreground">
            Add a new assessment test to the lesson.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Test Configuration</CardTitle>
          <CardDescription>
            Define the test title, passing score, and questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TestForm onSubmit={onSubmit} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  )
}

export default function CreateTestPage() {
  return (
    <Suspense fallback={
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <CreateTestContent />
    </Suspense>
  )
}
