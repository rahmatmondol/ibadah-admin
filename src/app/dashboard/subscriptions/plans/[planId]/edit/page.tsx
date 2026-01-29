"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { PlanForm } from "@/components/subscriptions/plan-form"
import { subscriptionService } from "@/lib/api"
import { Plan } from "@/types/subscription"

export default function EditPlanPage() {
  const router = useRouter()
  const params = useParams()
  const planId = params.planId as string
  const [plan, setPlan] = useState<Plan | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const result = await subscriptionService.getPlanById(planId)
        if (result.success) {
          setPlan(result.data)
        } else {
          // Fallback: try to find in list if single get fails (common in some simple APIs)
           const listResult = await subscriptionService.getPlans()
           let plansList: Plan[] = []
           
           if (Array.isArray(listResult)) {
             plansList = listResult
           } else if (listResult.data && Array.isArray(listResult.data)) {
             plansList = listResult.data
           } else if (listResult.plans && Array.isArray(listResult.plans)) {
             plansList = listResult.plans
           }

           if (plansList.length > 0) {
               const found = plansList.find((p: Plan) => p.planId === planId)
               if (found) setPlan(found)
               else toast.error("Plan not found")
           } else {
               toast.error(result.message || "Failed to fetch plan details")
           }
        }
      } catch (error: any) {
        console.error("Error fetching plan:", error)
        toast.error("Error fetching plan details")
      } finally {
        setIsLoading(false)
      }
    }

    if (planId) {
      fetchPlan()
    }
  }, [planId])

  const handleSubmit = async (data: any) => {
    setIsSaving(true)
    try {
      await subscriptionService.updatePlan(planId, data)
      toast.success("Plan updated successfully")
      router.push("/dashboard/subscriptions/plans")
    } catch (error: any) {
      console.error("Error updating plan:", error)
      toast.error(error.message || "Failed to update plan")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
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
          <h1 className="text-3xl font-bold tracking-tight">Edit Plan</h1>
          <p className="text-muted-foreground">
            Update subscription plan details.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Plan Details</CardTitle>
          <CardDescription>
            Edit the details for {plan?.name || planId}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {plan && <PlanForm initialData={plan} onSubmit={handleSubmit} isLoading={isSaving} />}
        </CardContent>
      </Card>
    </div>
  )
}
