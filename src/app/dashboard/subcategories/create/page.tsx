"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { SubCategoryForm } from "@/components/subcategories/subcategory-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { subCategoryService } from "@/lib/api"
import { toast } from "sonner"

export default function CreateSubCategoryPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    try {
      const result = await subCategoryService.create(formData)
      if (result.success) {
        toast.success("Subcategory created successfully")
        router.push("/dashboard/subcategories")
      } else {
        toast.error(result.message || "Failed to create subcategory")
      }
    } catch (error: any) {
      console.error("Error creating subcategory:", error)
      toast.error(error.message || "An error occurred while creating subcategory")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 mx-auto w-full">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Create New Subcategory</h1>
      </div>

      <div className="bg-card rounded-lg border p-6 shadow-sm">
        <SubCategoryForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  )
}
