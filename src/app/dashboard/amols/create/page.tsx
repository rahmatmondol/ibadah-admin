"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AmolForm } from "@/components/amols/amol-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { amolService } from "@/lib/api"
import { toast } from "sonner"

export default function CreateAmolPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    try {
      const result = await amolService.create(formData)
      if (result.success) {
        toast.success("Amol created successfully")
        router.push("/dashboard/amols")
      } else {
        toast.error(result.message || "Failed to create amol")
      }
    } catch (error: any) {
      console.error("Error creating amol:", error)
      toast.error(error.message || "An error occurred while creating amol")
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
        <h1 className="text-2xl font-bold tracking-tight">Create New Amol</h1>
      </div>

      <div className="bg-card rounded-lg border p-6 shadow-sm">
        <AmolForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  )
}
