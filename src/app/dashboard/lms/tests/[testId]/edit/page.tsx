"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { lmsService } from "@/lib/api"
import { Test } from "@/types/lms"
import { TestForm } from "@/components/lms/test-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Loader2 } from "lucide-react"

export default function EditTestPage({ params }: { params: Promise<{ testId: string }> }) {
  const router = useRouter()
  const { testId } = use(params)
  const [test, setTest] = useState<Test | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const result = await lmsService.getTestById(testId)
        if (result.success) {
          setTest(result.data)
        } else {
          toast.error(result.message || "Failed to fetch test")
          router.push("/dashboard/lms")
        }
      } catch (error: any) {
        console.error("Error fetching test:", error)
        toast.error(error.message || "An error occurred while fetching test")
        router.push("/dashboard/lms")
      } finally {
        setIsLoading(false)
      }
    }

    fetchTest()
  }, [testId, router])

  const onSubmit = async (data: any) => {
    if (!test) return
    setIsSaving(true)
    try {
      const payload = {
        ...data,
        questions: data.questions.map((question: { correctAnswer: number }) => ({
          ...question,
          correctAnswer: Number(question.correctAnswer) - 1
        }))
      }
      const result = await lmsService.updateTest(test.id, payload)
      if (result.success) {
        toast.success("Test updated successfully")
        router.push(`/dashboard/lms/${test.lessonId}`)
      } else {
        toast.error(result.message || "Failed to update test")
      }
    } catch (error: any) {
      console.error("Error updating test:", error)
      toast.error(error.message || "An error occurred while updating test")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!test) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Test</h1>
          <p className="text-muted-foreground">
            Update the test title, passing score, and questions.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Test Configuration</CardTitle>
          <CardDescription>
            Modify the test settings and questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TestForm
            initialData={{
              title: test.title,
              passingScore: test.passingScore,
              questions: test.questions.map((question) => ({
                ...question,
                correctAnswer: question.correctAnswer + 1
              })),
            }}
            onSubmit={onSubmit}
            isLoading={isSaving}
          />
        </CardContent>
      </Card>
    </div>
  )
}
