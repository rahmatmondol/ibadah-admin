"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, CreditCard, Activity, ArrowUpRight, Loader2 } from "lucide-react"
import { dashboardService } from "@/lib/api"
import { toast } from "sonner"

interface DashboardStats {
    totalUsers: number;
    activeUsers: number;
    totalAmols: number;
    totalYwtl: number;
    recentUsers: {
        id: string;
        username: string;
        email: string;
        createdAt: string;
    }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
        try {
            const result = await dashboardService.getStats()
            if (result.success) {
                setStats(result.data)
            }
        } catch (error) {
            console.error("Error fetching dashboard stats:", error)
            // toast.error("Failed to load dashboard statistics")
        } finally {
            setIsLoading(false)
        }
    }
    fetchStats()
  }, [])

  if (isLoading) {
      return (
          <div className="flex justify-center items-center h-[50vh]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
      )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Users
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Users
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeUsers || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amols</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalAmols || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Videos
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalYwtl || 0}</div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-7">
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
            <p className="text-sm text-muted-foreground">
              New users who joined recently.
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {stats?.recentUsers?.map((user) => (
                  <div key={user.id} className="flex items-center">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.username}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <div className="ml-auto font-medium text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                    </div>
                  </div>
              ))}
              {(!stats?.recentUsers || stats.recentUsers.length === 0) && (
                  <div className="text-center text-muted-foreground">No recent users found.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
