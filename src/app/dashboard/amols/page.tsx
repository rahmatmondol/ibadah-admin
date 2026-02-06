"use client"

import { useEffect, useState } from "react"
import Cookies from "js-cookie"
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
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Loader2, Plus, FileText, MoreHorizontal, Edit, Trash2, Eye } from "lucide-react"
import { amolService } from "@/lib/api"
import { getCleanImageUrl } from "@/lib/utils"
import { Amol, AmolResponse } from "@/types/amol"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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

export default function AmolsPage() {
  const router = useRouter()
  const [amols, setAmols] = useState<Amol[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [amolToDelete, setAmolToDelete] = useState<Amol | null>(null)
  const limit = 20

  const fetchAmols = async () => {
    setIsLoading(true)
    try {
      const result: AmolResponse = await amolService.getAll(page, limit)

      if (result.success) {
        setAmols(result.data.amols)
      } else {
        toast.error(result.message || "Failed to fetch amols")
      }
    } catch (error: any) {
      console.error("Error fetching amols:", error)
      toast.error(error.message || "An error occurred while fetching amols")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAmols()
  }, [page])

  const handleDelete = async (id: string) => {
    try {
        const result = await amolService.delete(id)
        if (result.success) {
            toast.success("Amol deleted successfully")
            fetchAmols()
        } else {
            toast.error(result.message || "Failed to delete amol")
        }
    } catch (error: any) {
        console.error("Error deleting amol:", error)
        toast.error(error.message || "An error occurred while deleting amol")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Amols</h1>
          <p className="text-muted-foreground">
            Manage your application's amols (actions/duas).
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/amols/create")}>
          <Plus className="mr-2 h-4 w-4" /> Add New
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Amols List</CardTitle>
          <CardDescription>
            View and manage all amols currently in the system.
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
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Reward</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Participants</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {amols.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No amols found
                    </TableCell>
                  </TableRow>
                ) : (
                  amols.map((amol) => (
                    <TableRow
                      key={amol.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => router.push(`/dashboard/amols/${amol.id}`)}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          {amol.imageUrl ? (
                            <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0">
                              <img
                                src={getCleanImageUrl(amol.imageUrl)}
                                alt={amol.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span>{amol.title}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {amol.amolType}
                        </Badge>
                      </TableCell>
                      <TableCell>{amol.category.name}</TableCell>
                      <TableCell>
                        {amol.targetCount} {amol.targetUnit}
                      </TableCell>
                      <TableCell>{amol.rewardPoints} pts</TableCell>
                      <TableCell>
                        <Badge variant={amol.isActive ? "default" : "secondary"}>
                          {amol.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {amol.participantCount}
                      </TableCell>
                      <TableCell className="text-right">
                        <div onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => router.push(`/dashboard/amols/${amol.id}`)}>
                                <Eye className="mr-2 h-4 w-4" /> View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => router.push(`/dashboard/amols/${amol.id}/edit`)}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600 cursor-pointer"
                                onSelect={() => setAmolToDelete(amol)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}

          <div className="flex items-center justify-end space-x-2 py-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || isLoading}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={isLoading || amols.length < limit}
            >
              Next
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!amolToDelete} onOpenChange={(open) => !open && setAmolToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the amol
              "{amolToDelete?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (amolToDelete) {
                  handleDelete(amolToDelete.id)
                  setAmolToDelete(null)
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
