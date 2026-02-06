"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { SubCategoryForm } from "@/components/subcategories/subcategory-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { subCategoryService } from "@/lib/api"
import { toast } from "sonner"
import { SubCategory } from "@/types/amol"

export default function EditSubCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const [subCategory, setSubCategory] = useState<SubCategory | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchSubCategory = async () => {
      try {
        // Since getById might not exist or work, we might need to fallback to getAll and find
        // But I added getById assuming it works or I'll fix it if it doesn't.
        // Let's try getById first.
        // If the API doesn't support it, we will see an error.
        // Alternatively, I can fetch all and find.
        // Let's assume standard REST API design.
        const result = await subCategoryService.getById(id)
        if (result.success) {
          setSubCategory(result.data)
        } else {
            // Fallback: try fetching all and finding the one
             const allRes = await subCategoryService.getAll();
             if (allRes.success) {
                 const found = allRes.data.find((s: SubCategory) => s.id === id);
                 if (found) {
                     setSubCategory(found);
                 } else {
                     toast.error("Subcategory not found");
                     router.push("/dashboard/subcategories");
                 }
             } else {
                toast.error("Failed to fetch subcategory details")
                router.push("/dashboard/subcategories")
             }
        }
      } catch (error) {
        console.error("Error fetching subcategory:", error)
        toast.error("Error fetching subcategory details")
        router.push("/dashboard/subcategories")
      } finally {
        setIsLoading(false)
      }
    }
    fetchSubCategory()
  }, [id, router])

  const handleSubmit = async (formData: FormData) => {
    setIsSaving(true)
    try {
      const result = await subCategoryService.update(id, formData)
      if (result.success) {
        toast.success("Subcategory updated successfully")
        router.push("/dashboard/subcategories")
      } else {
        toast.error(result.message || "Failed to update subcategory")
      }
    } catch (error: any) {
      console.error("Error updating subcategory:", error)
      toast.error(error.message || "An error occurred while updating subcategory")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 mx-auto w-full">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Edit Subcategory</h1>
      </div>

      <div className="bg-card rounded-lg border p-6 shadow-sm">
        {subCategory && <SubCategoryForm initialData={subCategory} onSubmit={handleSubmit} isLoading={isSaving} />}
      </div>
    </div>
  )
}
