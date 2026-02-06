"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { SubCategory, Category } from "@/types/amol"
import { categoryService } from "@/lib/api"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { getCleanImageUrl } from "@/lib/utils"

const subCategoryFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  description: z.string().optional(),
  categoryId: z.string().min(1, { message: "Category is required." }),
})

type SubCategoryFormValues = z.infer<typeof subCategoryFormSchema>

interface SubCategoryFormProps {
  initialData?: SubCategory | null
  onSubmit: (data: FormData) => Promise<void>
  isLoading?: boolean
}

export function SubCategoryForm({ initialData, onSubmit, isLoading }: SubCategoryFormProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.imageUrl ? getCleanImageUrl(initialData.imageUrl) || null : null)
  
  const form = useForm<SubCategoryFormValues>({
    resolver: zodResolver(subCategoryFormSchema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      categoryId: initialData?.categoryId || "",
    },
  })

  useEffect(() => {
    const fetchCategories = async () => {
        try {
            const result = await categoryService.getAll(false)
            if (result.success) {
                if (Array.isArray(result.data)) {
                    setCategories(result.data)
                } else if (result.data && Array.isArray(result.data.categories)) {
                    setCategories(result.data.categories)
                } else {
                    setCategories([])
                    console.error("Categories data is not an array:", result.data)
                }
            }
        } catch (error) {
            console.error("Failed to fetch categories", error)
            toast.error("Failed to load categories")
        }
    }
    fetchCategories()
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (values: SubCategoryFormValues) => {
    const formData = new FormData()
    
    formData.append("name", values.name)
    formData.append("categoryId", values.categoryId)
    if (values.description) formData.append("description", values.description)
    if (imageFile) formData.append("image", imageFile)

    await onSubmit(formData)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                        <Input placeholder="Subcategory name" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Parent Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {categories?.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                            </SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                        <Textarea 
                            placeholder="Description..." 
                            className="min-h-[120px]"
                            {...field} 
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>

            <div className="space-y-6">
                 <Card className="p-4">
                   <h3 className="font-semibold mb-4">Media</h3>
                   <div className="space-y-4">
                      <div className="space-y-2">
                          <FormLabel>Image</FormLabel>
                          <div className="flex flex-col gap-4">
                              {imagePreview ? (
                                  <div className="relative w-full aspect-square rounded-md border overflow-hidden group">
                                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                          <Button type="button" variant="secondary" size="sm" onClick={() => document.getElementById('image-upload')?.click()}>
                                              Change Image
                                          </Button>
                                      </div>
                                  </div>
                              ) : (
                                  <div className="w-full aspect-square rounded-md border border-dashed flex items-center justify-center bg-muted/50 text-muted-foreground hover:bg-muted/70 transition-colors cursor-pointer" onClick={() => document.getElementById('image-upload')?.click()}>
                                      <div className="flex flex-col items-center gap-2">
                                          <span className="text-sm">Click to upload image</span>
                                      </div>
                                  </div>
                              )}
                              <Input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                              {imageFile && <p className="text-xs text-muted-foreground text-center">{imageFile.name}</p>}
                          </div>
                      </div>
                   </div>
                </Card>
            </div>
        </div>

        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? "Update Subcategory" : "Create Subcategory"}
        </Button>
      </form>
    </Form>
  )
}
