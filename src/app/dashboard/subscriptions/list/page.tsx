"use client"

import { useEffect, useState } from "react"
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { subscriptionService } from "@/lib/api"
import { Subscription } from "@/types/subscription"
import { format } from "date-fns"

export default function SubscriptionsListPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const limit = 20

  const fetchSubscriptions = async () => {
    setIsLoading(true)
    try {
      const result = await subscriptionService.getAllSubscriptions(page, limit)
      
      let subsData: Subscription[] = []
      
      if (Array.isArray(result)) {
        subsData = result
      } else if (result.data && Array.isArray(result.data)) {
        subsData = result.data
      } else if (result.data?.subscriptions && Array.isArray(result.data.subscriptions)) {
        subsData = result.data.subscriptions
      } else if (result.subscriptions && Array.isArray(result.subscriptions)) {
        subsData = result.subscriptions
      }
      
      setSubscriptions(subsData)

      if (!subsData.length && result.success === false) {
        toast.error(result.message || "Failed to fetch subscriptions")
      }
    } catch (error: any) {
      console.error("Error fetching subscriptions:", error)
      toast.error("Error fetching subscriptions")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSubscriptions()
  }, [page])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "default"
      case "cancelled": return "destructive"
      case "expired": return "secondary"
      case "pending": return "outline"
      default: return "secondary"
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Subscriptions</h1>
        <p className="text-muted-foreground">
          View all user subscriptions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscriptions</CardTitle>
          <CardDescription>
            List of all subscriptions in the system.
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
                  <TableHead>User</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Auto Renew</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No subscriptions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  subscriptions.map((sub) => (
                    <TableRow key={sub.id || sub._id}>
                      <TableCell>
                        <div className="font-medium">
                          {sub.user?.name || 
                           (sub.user?.firstName && sub.user?.lastName ? `${sub.user.firstName} ${sub.user.lastName}` : 
                           (sub.user?.firstName || "Unknown User"))}
                        </div>
                        <div className="text-xs text-muted-foreground">{sub.user?.email}</div>
                      </TableCell>
                      <TableCell>{sub.plan?.name || sub.planId}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(sub.status) as any}>
                          {sub.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{sub.startDate ? format(new Date(sub.startDate), "PP") : "-"}</TableCell>
                      <TableCell>{sub.endDate ? format(new Date(sub.endDate), "PP") : "Active"}</TableCell>
                      <TableCell>{sub.autoRenew ? "Yes" : "No"}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
