"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { TaskForm } from "@/components/lms/task-form"
import { lmsService } from "@/lib/api"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function AssignTaskPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      const result = await lmsService.assignTask(data)
      if (result.success) {
        toast.success("Task assigned successfully")
        router.push("/dashboard/lms")
      } else {
        toast.error(result.message || "Failed to assign task")
      }
    } catch (error: any) {
      console.error("Error assigning task:", error)
      toast.error(error.message || "An error occurred while assigning task")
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
          <h1 className="text-3xl font-bold tracking-tight">Assign Task</h1>
          <p className="text-muted-foreground">
            Assign a personal learning task to a specific user.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task Assignment</CardTitle>
          <CardDescription>
            The user will receive a notification and see this in their personal tasks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TaskForm onSubmit={onSubmit} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  )
}
