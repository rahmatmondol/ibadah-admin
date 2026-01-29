"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import Link from "next/link"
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
import { Loader2, Plus, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { subscriptionService } from "@/lib/api"
import { Plan } from "@/types/subscription"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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

export default function PlansPage() {
  const router = useRouter()
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [planToDelete, setPlanToDelete] = useState<Plan | null>(null)

  const fetchPlans = async () => {
    setIsLoading(true)
    try {
      const result = await subscriptionService.getPlans()
      
      let plansData: Plan[] = []
      
      if (Array.isArray(result)) {
        plansData = result
      } else if (result.data && Array.isArray(result.data)) {
        plansData = result.data
      } else if (result.data?.plans && Array.isArray(result.data.plans)) {
        plansData = result.data.plans
      } else if (result.plans && Array.isArray(result.plans)) {
        plansData = result.plans
      }
      
      setPlans(plansData)
      
      if (!plansData.length && !result.success && !Array.isArray(result)) {
         // Only show error if we couldn't extract plans AND it wasn't a successful-looking response
         // But some APIs return success: false for empty lists or errors.
         // If result.success is explicitly false and we found no data, maybe show message.
         if (result.success === false) {
             toast.error(result.message || "Failed to fetch plans")
         }
      }

    } catch (error: any) {
      console.error("Error fetching plans:", error)
      toast.error(error.message || "An error occurred while fetching plans")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (planId: string) => {
    try {
      await subscriptionService.deletePlan(planId)
      toast.success("Plan deleted successfully")
      fetchPlans()
    } catch (error: any) {
      toast.error(error.message || "Failed to delete plan")
    }
  }

  useEffect(() => {
    fetchPlans()
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subscription Plans</h1>
          <p className="text-muted-foreground">
            Manage subscription plans and pricing.
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/subscriptions/plans/create")}>
          <Plus className="mr-2 h-4 w-4" /> Create Plan
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Plans</CardTitle>
          <CardDescription>
            List of all available subscription plans.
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
                  <TableHead>Plan ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plans.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No plans found. Create one to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  plans.map((plan) => (
                    <TableRow key={plan.planId}>
                      <TableCell className="font-medium">{plan.planId}</TableCell>
                      <TableCell>{plan.name}</TableCell>
                      <TableCell>${plan.price}</TableCell>
                      <TableCell className="capitalize">{plan.period}</TableCell>
                      <TableCell>
                        <Badge variant={plan.isActive ? "default" : "secondary"}>
                          {plan.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/subscriptions/plans/${plan.planId}/edit`}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onSelect={() => setPlanToDelete(plan)}
                              className="text-red-600 cursor-pointer"
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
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

      <AlertDialog open={!!planToDelete} onOpenChange={(open) => !open && setPlanToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the plan
              "{planToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (planToDelete) {
                  handleDelete(planToDelete.planId)
                  setPlanToDelete(null)
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
