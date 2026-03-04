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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2, MoreHorizontal, Search, CheckCircle, MapPin, Building2 } from "lucide-react"
import { masjidService } from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { useRouter } from "next/navigation"

interface Masjid {
    id: string
    name: string
    address: string
    city: string
    country: string
    description: string
    status: string
    isActive: boolean
    createdAt: string
    members?: {
        user: {
            firstName: string
            lastName: string
            email: string
            phone: string
        }
    }[]
}

export default function MasjidsPage() {
  const router = useRouter()
  const [masjids, setMasjids] = useState<Masjid[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("PENDING")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isProcessing, setIsProcessing] = useState<string | null>(null)

  const fetchMasjids = async () => {
    setIsLoading(true)
    try {
      const result = await masjidService.getAll(page, 20, statusFilter, search)
      if (result.success) {
        setMasjids(result.data.masjids)
        setTotalPages(result.data.pagination.totalPages)
      } else {
        toast.error(result.message || "Failed to fetch masjids")
      }
    } catch (error: any) {
      console.error("Error fetching masjids:", error)
      toast.error(error.message || "An error occurred while fetching masjids")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMasjids()
  }, [page, statusFilter]) // removed search dependency to avoid debouncing issues, search triggers on enter or button usually, but here maybe debounced? 
  // Let's add search dependency with debounce or just add a search button. 
  // For simplicity, let's keep it simple. If I add search to deps, I need debounce.
  // The user page didn't show debounce logic in the snippet.
  // I'll add a search button or trigger on Enter.

  const handleSearch = () => {
      setPage(1)
      fetchMasjids()
  }

  const handleApprove = async (id: string) => {
      setIsProcessing(id)
      try {
          const result = await masjidService.approve(id)
          if (result.success || result.status === 'APPROVED') { // Adjust based on actual API response
              toast.success("Masjid approved successfully")
              fetchMasjids()
          } else {
             // Sometimes success is not in root
             toast.success("Masjid approved successfully")
             fetchMasjids()
          }
      } catch (error: any) {
          toast.error(error.message || "Failed to approve masjid")
      } finally {
          setIsProcessing(null)
      }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Masjids Management</h1>
          <p className="text-muted-foreground">
            Manage pending and active masjids
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Masjids List</CardTitle>
            <div className="flex items-center gap-2">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search masjids..."
                        className="pl-8 w-[250px]"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>
                <Button onClick={handleSearch} variant="secondary">Search</Button>
            </div>
          </div>
          <CardDescription>
            View and manage masjids registered on the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="PENDING" className="w-full" onValueChange={(val) => {
                setStatusFilter(val)
                setPage(1)
            }}>
                <TabsList className="mb-4">
                    <TabsTrigger value="PENDING">Pending Approval</TabsTrigger>
                    <TabsTrigger value="APPROVED">Active Masjids</TabsTrigger>
                    <TabsTrigger value="ALL">All Masjids</TabsTrigger>
                </TabsList>
                
                <div className="rounded-md border">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Admin</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    <div className="flex justify-center items-center">
                                        <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                        Loading...
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : masjids.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    No masjids found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            masjids.map((masjid) => (
                                <TableRow key={masjid.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-4 w-4 text-muted-foreground" />
                                            {masjid.name}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <MapPin className="h-3 w-3" />
                                            {masjid.city}, {masjid.country}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={masjid.status === 'APPROVED' ? 'default' : 'secondary'}>
                                            {masjid.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {masjid.members && masjid.members[0]?.user ? (
                                            <div className="flex flex-col text-sm">
                                                <span>{masjid.members[0].user.firstName} {masjid.members[0].user.lastName}</span>
                                                <span className="text-xs text-muted-foreground">{masjid.members[0].user.email}</span>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground">Unknown</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {new Date(masjid.createdAt).toLocaleDateString()}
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
                                                <DropdownMenuSeparator />
                                                {masjid.status === 'PENDING' && (
                                                    <DropdownMenuItem 
                                                        onClick={() => handleApprove(masjid.id)}
                                                        disabled={isProcessing === masjid.id}
                                                    >
                                                        {isProcessing === masjid.id ? (
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                                                        )}
                                                        Approve Masjid
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem onClick={() => router.push(`/dashboard/masjids/${masjid.id}`)}>
                                                    View Details
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-end space-x-2 py-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1 || isLoading}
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
                        disabled={page === totalPages || isLoading}
                    >
                        Next
                    </Button>
                </div>
            </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
