"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { CategoryForm } from "@/components/categories/category-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { categoryService } from "@/lib/api"
import { toast } from "sonner"
import { Category } from "@/types/amol"

export default function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const [category, setCategory] = useState<Category | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const result = await categoryService.getById(id)
        if (result.success) {
          setCategory(result.data)
        } else {
          toast.error("Failed to fetch category details")
          router.push("/dashboard/categories")
        }
      } catch (error) {
        console.error("Error fetching category:", error)
        toast.error("Error fetching category details")
        router.push("/dashboard/categories")
      } finally {
        setIsLoading(false)
      }
    }
    fetchCategory()
  }, [id, router])

  const handleSubmit = async (formData: FormData) => {
    setIsSaving(true)
    try {
      const result = await categoryService.update(id, formData)
      if (result.success) {
        toast.success("Category updated successfully")
        router.push("/dashboard/categories")
      } else {
        toast.error(result.message || "Failed to update category")
      }
    } catch (error: any) {
      console.error("Error updating category:", error)
      toast.error(error.message || "An error occurred while updating category")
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
        <h1 className="text-2xl font-bold tracking-tight">Edit Category</h1>
      </div>

      <div className="bg-card rounded-lg border p-6 shadow-sm">
        {category && <CategoryForm initialData={category} onSubmit={handleSubmit} isLoading={isSaving} />}
      </div>
    </div>
  )
}
