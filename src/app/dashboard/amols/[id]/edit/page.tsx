"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { AmolForm } from "@/components/amols/amol-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { amolService } from "@/lib/api"
import { toast } from "sonner"
import { Amol } from "@/types/amol"

export default function EditAmolPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const [amol, setAmol] = useState<Amol | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchAmol = async () => {
      try {
        const result = await amolService.getById(id)
        if (result.success) {
          setAmol(result.data)
        } else {
          toast.error("Failed to fetch amol details")
          router.push("/dashboard/amols")
        }
      } catch (error) {
        console.error("Error fetching amol:", error)
        toast.error("Error fetching amol details")
        router.push("/dashboard/amols")
      } finally {
        setIsLoading(false)
      }
    }
    fetchAmol()
  }, [id, router])

  const handleSubmit = async (formData: FormData) => {
    setIsSaving(true)
    try {
      const result = await amolService.update(id, formData)
      if (result.success) {
        toast.success("Amol updated successfully")
        router.push("/dashboard/amols")
      } else {
        toast.error(result.message || "Failed to update amol")
      }
    } catch (error: any) {
      console.error("Error updating amol:", error)
      toast.error(error.message || "An error occurred while updating amol")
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
        <h1 className="text-2xl font-bold tracking-tight">Edit Amol</h1>
      </div>

      <div className="bg-card rounded-lg border p-6 shadow-sm">
        {amol && <AmolForm initialData={amol} onSubmit={handleSubmit} isLoading={isSaving} />}
      </div>
    </div>
  )
}
