"use client"

import { useEffect, useState, useRef } from "react"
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
import { Loader2, Plus, FileText, MoreHorizontal, Edit, Trash2, Eye, Upload, Download, FileSpreadsheet } from "lucide-react"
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
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, pages: 1 })
  const [amolToDelete, setAmolToDelete] = useState<Amol | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [validationResult, setValidationResult] = useState<{ valid: any[]; invalid: { row: any; errors: string[] }[] } | null>(null)
  const [isValidationOpen, setIsValidationOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const limit = 20

  const fetchAmols = async () => {
    setIsLoading(true)
    try {
      const result: AmolResponse = await amolService.getAll(page, limit)

      if (result.success) {
        setAmols(result.data.amols)
        if (result.data.pagination) {
          setPagination(result.data.pagination)
        } else {
          setPagination((prev) => ({
            ...prev,
            total: result.data.amols.length,
            page,
            limit
          }))
        }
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

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      toast.error("Please upload a valid CSV file")
      return
    }

    const formData = new FormData()
    formData.append("file", file)

    setIsValidating(true)
    try {
      const result = await amolService.bulkValidate(formData)
      if (result.success) {
        setValidationResult(result.data)
        setIsValidationOpen(true)
      } else {
        toast.error(result.message || "Failed to validate amols")
      }
    } catch (error: any) {
      console.error("Error validating amols:", error)
      toast.error(error.message || "An error occurred during validation")
    } finally {
      setIsValidating(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleConfirmImport = async () => {
    if (!validationResult) return
    setIsConfirming(true)
    try {
      const result = await amolService.bulkConfirm(validationResult.valid)
      if (result.success) {
        toast.success("Bulk import completed successfully")
        setIsValidationOpen(false)
        setValidationResult(null)
        fetchAmols()
      } else {
        toast.error(result.message || "Failed to import amols")
      }
    } catch (error: any) {
      console.error("Error confirming import:", error)
      toast.error(error.message || "An error occurred during import")
    } finally {
      setIsConfirming(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await amolService.exportAll()
      toast.success("Export started")
    } catch (error: any) {
      console.error("Error exporting amols:", error)
      toast.error("Failed to export amols")
    } finally {
      setIsExporting(false)
    }
  }

  const handleDownloadExample = async () => {
    try {
      await amolService.downloadExample()
    } catch (error: any) {
      console.error("Error downloading example:", error)
      toast.error("Failed to download example CSV")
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
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".csv"
            onChange={handleFileChange}
          />
          <Button variant="outline" onClick={handleDownloadExample}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Example CSV
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export CSV
          </Button>
          <Button variant="outline" onClick={handleImportClick} disabled={isValidating}>
            {isValidating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Validate CSV
          </Button>
          <Button onClick={() => router.push("/dashboard/amols/create")}>
            <Plus className="mr-2 h-4 w-4" /> Add New
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Amols List</CardTitle>
          <CardDescription>
            View and manage all amols currently in the system.
          </CardDescription>
          <div className="text-sm text-muted-foreground">Total: {pagination.total}</div>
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

          <div className="flex items-center justify-between py-4">
            <div className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.pages}
            </div>
            <div className="flex items-center space-x-2">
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
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={isLoading || page >= pagination.pages}
            >
              Next
            </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={isValidationOpen} onOpenChange={setIsValidationOpen}>
        <AlertDialogContent className="max-w-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>CSV Validation Results</AlertDialogTitle>
            <AlertDialogDescription>
              {validationResult ? `${validationResult.valid.length} valid, ${validationResult.invalid.length} invalid` : "No validation results"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="font-medium">Valid Amols</div>
              <div className="max-h-40 overflow-auto rounded-md border p-3 text-sm">
                {validationResult?.valid?.length ? (
                  validationResult.valid.map((item, index) => (
                    <div key={`valid-${index}`} className="flex items-center justify-between">
                      <span>{item.title || `Row ${index + 1}`}</span>
                      <span className="text-muted-foreground">{item.categoryName || item.categoryId || ""}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground">No valid amols</div>
                )}
              </div>
            </div>
            <div className="grid gap-2">
              <div className="font-medium">Invalid Amols</div>
              <div className="max-h-40 overflow-auto rounded-md border p-3 text-sm">
                {validationResult?.invalid?.length ? (
                  validationResult.invalid.map((item, index) => (
                    <div key={`invalid-${index}`} className="mb-2">
                      <div className="font-medium">{item.row?.title || `Row ${index + 1}`}</div>
                      <div className="text-muted-foreground">{item.errors.join(", ")}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground">No invalid amols</div>
                )}
              </div>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setValidationResult(null)}>Close</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmImport} disabled={isConfirming || !validationResult?.valid?.length}>
              {isConfirming ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm Import
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
