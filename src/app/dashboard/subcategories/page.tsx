"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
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
import { Loader2, Plus, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { subCategoryService } from "@/lib/api"
import { SubCategory } from "@/types/amol"

export default function SubCategoriesPage() {
  const router = useRouter()
  const [subCategories, setSubCategories] = useState<SubCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchSubCategories = async () => {
    setIsLoading(true)
    try {
      const result = await subCategoryService.getAll()
      if (result.success) {
        if (Array.isArray(result.data)) {
            setSubCategories(result.data)
        } else if (result.data && Array.isArray(result.data.subCategories)) {
            setSubCategories(result.data.subCategories)
        } else {
            setSubCategories([])
            console.error("Subcategories data is not an array:", result.data)
        }
      } else {
        toast.error(result.message || "Failed to fetch subcategories")
      }
    } catch (error: any) {
      console.error("Error fetching subcategories:", error)
      toast.error(error.message || "An error occurred while fetching subcategories")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSubCategories()
  }, [])

  const handleDelete = async (id: string) => {
      if (!confirm("Are you sure you want to delete this subcategory?")) return

      try {
          const result = await subCategoryService.delete(id)
          if (result.success) {
              toast.success("Subcategory deleted successfully")
              fetchSubCategories()
          } else {
              toast.error(result.message || "Failed to delete subcategory")
          }
      } catch (error: any) {
          console.error("Error deleting subcategory:", error)
          toast.error(error.message || "An error occurred while deleting subcategory")
      }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subcategories</h1>
          <p className="text-muted-foreground">
            Manage amol subcategories.
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/subcategories/create")}>
          <Plus className="mr-2 h-4 w-4" /> Add New
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subcategories List</CardTitle>
          <CardDescription>
            View and manage all subcategories.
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
                  <TableHead>Name</TableHead>
                  <TableHead>Parent Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subCategories.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                            No subcategories found
                        </TableCell>
                    </TableRow>
                ) : (
                    subCategories.map((sub) => (
                      <TableRow key={sub.id}>
                        <TableCell className="font-medium">
                           {sub.name}
                        </TableCell>
                         <TableCell>
                           {sub.category?.name || sub.categoryId}
                        </TableCell>
                        <TableCell>
                           {sub.description || "-"}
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
                              <DropdownMenuItem onClick={() => router.push(`/dashboard/subcategories/${sub.id}/edit`)}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(sub.id)}>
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
    </div>
  )
}
