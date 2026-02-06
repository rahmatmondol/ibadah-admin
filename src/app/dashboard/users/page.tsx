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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2, MoreHorizontal, UserCog, Search, Users, UserCheck, UserPlus } from "lucide-react"
import { userService } from "@/lib/api"
import { User, UserStats } from "@/types/user"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [accountTypeFilter, setAccountTypeFilter] = useState("ALL")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  
  // Account Type Change State
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [newAccountType, setNewAccountType] = useState<string>("")
  const [isUpdating, setIsUpdating] = useState(false)

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const result = await userService.getAll(page, 20, accountTypeFilter, search)
      if (result.success) {
        setUsers(result.data.users)
        setTotalPages(result.data.pagination.pages)
      } else {
        toast.error(result.message || "Failed to fetch users")
      }
    } catch (error: any) {
      console.error("Error fetching users:", error)
      toast.error(error.message || "An error occurred while fetching users")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchStats = async () => {
      try {
          const result = await userService.getStats()
          if (result.success) {
              setStats(result.data)
          }
      } catch (error) {
          console.error("Error fetching stats:", error)
      }
  }

  useEffect(() => {
    fetchUsers()
  }, [page, accountTypeFilter])

  useEffect(() => {
      fetchStats()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
      e.preventDefault()
      setPage(1)
      fetchUsers()
  }

  const handleAccountTypeUpdate = async () => {
      if (!selectedUser || !newAccountType) return

      setIsUpdating(true)
      try {
          const result = await userService.changeAccountType(selectedUser.id, newAccountType)
          if (result.success) {
              toast.success("Account type updated successfully")
              setUsers(users.map(u => u.id === selectedUser.id ? { ...u, accountType: newAccountType as any } : u))
              setSelectedUser(null)
          } else {
              toast.error(result.message || "Failed to update account type")
          }
      } catch (error: any) {
          console.error("Error updating account type:", error)
          toast.error("Failed to update account type")
      } finally {
          setIsUpdating(false)
      }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage users and their account types.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{stats.totalUsers}</div>
                  </CardContent>
              </Card>
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                      <UserCheck className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{stats.activeUsers}</div>
                  </CardContent>
              </Card>
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">New (30 Days)</CardTitle>
                      <UserPlus className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{stats.newUsersLast30Days}</div>
                  </CardContent>
              </Card>
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">By Type</CardTitle>
                      <UserCog className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-xs text-muted-foreground space-y-1">
                          <div className="flex justify-between"><span>Individual:</span> <span>{stats.byAccountType?.INDIVIDUAL || 0}</span></div>
                          <div className="flex justify-between"><span>Parents:</span> <span>{stats.byAccountType?.PARENTS || 0}</span></div>
                          <div className="flex justify-between"><span>Child:</span> <span>{stats.byAccountType?.CHILD || 0}</span></div>
                      </div>
                  </CardContent>
              </Card>
          </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Users List</CardTitle>
          <CardDescription>
            View and manage registered users.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <form onSubmit={handleSearch} className="flex gap-2 flex-1">
                    <Input 
                        placeholder="Search by username or email..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Button type="submit" variant="secondary">
                        <Search className="h-4 w-4" />
                    </Button>
                </form>
                <Select value={accountTypeFilter} onValueChange={setAccountTypeFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by Type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">All Types</SelectItem>
                        <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                        <SelectItem value="PARENTS">Parents</SelectItem>
                        <SelectItem value="CHILD">Child</SelectItem>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                </Select>
            </div>

          {isLoading ? (
             <div className="flex justify-center items-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : (
            <div className="space-y-4">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Account Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                No users found
                            </TableCell>
                        </TableRow>
                    ) : (
                        users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.firstName || '-'} {user.lastName || '-'}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                    ${user.accountType === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                                      user.accountType === 'PARENTS' ? 'bg-blue-100 text-blue-800' :
                                      user.accountType === 'CHILD' ? 'bg-green-100 text-green-800' :
                                      'bg-gray-100 text-gray-800'}`}>
                                    {user.accountType}
                                </span>
                            </TableCell>
                            <TableCell>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {user.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </TableCell>
                            <TableCell>
                                {new Date(user.createdAt).toLocaleDateString()}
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
                                <DropdownMenuItem onClick={() => {
                                    setSelectedUser(user)
                                    setNewAccountType(user.accountType)
                                }}>
                                    <UserCog className="mr-2 h-4 w-4" /> Change Type
                                </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            </TableCell>
                        </TableRow>
                        ))
                    )}
                </TableBody>
                </Table>
                
                {/* Pagination */}
                <div className="flex items-center justify-end space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                    >
                        Previous
                    </Button>
                    <div className="text-sm text-muted-foreground">
                        Page {page} of {totalPages}
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                    >
                        Next
                    </Button>
                </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Change Account Type Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Change Account Type</DialogTitle>
                <DialogDescription>
                    Update the account type for user <b>{selectedUser?.firstName || '-'} {selectedUser?.lastName || '-'}</b>.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="account-type" className="text-right">
                        Type
                    </Label>
                    <Select value={newAccountType} onValueChange={setNewAccountType}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                            <SelectItem value="PARENTS">Parents</SelectItem>
                            <SelectItem value="CHILD">Child</SelectItem>
                            <SelectItem value="ADMIN">Admin</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
                <Button onClick={handleAccountTypeUpdate} disabled={isUpdating}>
                    {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Update
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
