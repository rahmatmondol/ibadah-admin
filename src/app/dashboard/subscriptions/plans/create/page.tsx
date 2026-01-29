"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { PlanForm } from "@/components/subscriptions/plan-form"
import { subscriptionService } from "@/lib/api"

export default function CreatePlanPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      await subscriptionService.createPlan(data)
      toast.success("Plan created successfully")
      router.push("/dashboard/subscriptions/plans")
    } catch (error: any) {
      console.error("Error creating plan:", error)
      toast.error(error.message || "Failed to create plan")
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
          <h1 className="text-3xl font-bold tracking-tight">Create Plan</h1>
          <p className="text-muted-foreground">
            Add a new subscription plan to the system.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Plan Details</CardTitle>
          <CardDescription>
            Enter the details for the new subscription plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PlanForm onSubmit={handleSubmit} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  )
}
