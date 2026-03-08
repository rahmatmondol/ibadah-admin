"use client"

import { useState, useEffect } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Editor } from "@/components/ui/editor"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, AlertCircle } from "lucide-react"
import { DuasForm } from "./duas-form"
import { Amol, Category } from "@/types/amol"
import { categoryService, subCategoryService, quranService } from "@/lib/api"
import { Surah } from "@/types/quran"
import { toast } from "sonner"
import { getCleanImageUrl } from "@/lib/utils"

const duaSchema = z.object({
  label: z.string().min(1, "Label is required"),
  reference: z.string().min(1, "Reference is required"),
  surahNumber: z.coerce.number().optional(),
  ayahNumber: z.coerce.number().optional(),
  audioUrl: z.string().optional(),
})

const amolFormSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }),
  description: z.string().optional(),
  categoryId: z.string().min(1, { message: "Category is required." }),
  subCategoryId: z.string().optional(),
  amolType: z.string().min(1, { message: "Type is required." }),
  targetCount: z.coerce.number().min(0),
  targetUnit: z.string().min(1, { message: "Target unit is required." }),
  rewardPoints: z.coerce.number().min(0),
  isActive: z.boolean().default(true),
  canGroup: z.boolean().default(false),
  completionType: z.string().min(1, { message: "Completion type is required." }),
  duas: z.array(duaSchema).optional(),
})

type AmolFormValues = z.infer<typeof amolFormSchema>

interface AmolFormProps {
  initialData?: Amol | null
  onSubmit: (data: FormData) => Promise<void>
  isLoading?: boolean
}

export function AmolForm({ initialData, onSubmit, isLoading }: AmolFormProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredSubCategories, setFilteredSubCategories] = useState<any[]>([])
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.imageUrl ? getCleanImageUrl(initialData.imageUrl) || null : null)

  const form = useForm({
    resolver: zodResolver(amolFormSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      categoryId: initialData?.categoryId || "",
      subCategoryId: initialData?.subCategoryId || "",
      amolType: initialData?.amolType || "action",
      targetCount: initialData?.targetCount || 1,
      targetUnit: initialData?.targetUnit || "count",
      rewardPoints: initialData?.rewardPoints || 10,
      isActive: initialData?.isActive ?? true,
      canGroup: initialData?.canGroup ?? false,
      completionType: initialData?.completionType || "daily_reset",
      duas: initialData?.duas || [],
    },
  })

  const watchedCategoryId = form.watch("categoryId")
  const watchedAmolType = form.watch("amolType")

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catsRes, surahsRes] = await Promise.all([
            categoryService.getAll(false),
            quranService.getSurahs()
        ])

        console.log("Categories response:", catsRes);

        if (catsRes.success) {
          console.log("Categories response:", catsRes);
          if (Array.isArray(catsRes.data)) {
            setCategories(catsRes.data);
          } else if (catsRes.data && Array.isArray(catsRes.data.categories)) {
            setCategories(catsRes.data.categories);
          } else {
            console.error("Categories data is not an array:", catsRes.data);
            setCategories([]);
          }
        }

        console.log("Surahs response:", surahsRes);

        if (surahsRes.success) {
            setSurahs(surahsRes.data)
        }
      } catch (error) {
        console.error("Failed to fetch initial data", error)
        toast.error("Failed to load data")
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!watchedCategoryId) {
        setFilteredSubCategories([])
        return
      }

      try {
        const result = await categoryService.getSubCategories(watchedCategoryId)
        if (result.success) {
          if (Array.isArray(result.data)) {
            setFilteredSubCategories(result.data)
          } else if (result.data && Array.isArray(result.data.subCategories)) {
            setFilteredSubCategories(result.data.subCategories)
          } else {
            setFilteredSubCategories([])
          }
        } else {
          setFilteredSubCategories([])
        }
      } catch (error) {
        console.error("Failed to fetch subcategories", error)
        // Don't toast error here to avoid spamming if category is just changed
      }
    }

    fetchSubCategories()
  }, [watchedCategoryId])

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

  const handleSubmit = async (values: AmolFormValues) => {
    const formData = new FormData()
    
    // Add basic fields
    formData.append("title", values.title)
    if (values.description) formData.append("description", values.description)
    formData.append("categoryId", values.categoryId)
    if (values.subCategoryId) formData.append("subCategoryId", values.subCategoryId)
    formData.append("amolType", values.amolType)
    formData.append("targetCount", String(values.targetCount))
    formData.append("targetUnit", values.targetUnit)
    formData.append("rewardPoints", String(values.rewardPoints))
    formData.append("isActive", String(values.isActive))
    formData.append("canGroup", String(values.canGroup))
    formData.append("completionType", values.completionType)

    // Handle image file
    if (imageFile) {
      formData.append("image", imageFile)
    }

    // Handle duas for 'duas' type
    if (values.amolType === 'duas' && values.duas && values.duas.length > 0) {
      // Add orderIndex and stringify
      const formattedDuas = values.duas.map((dua, index) => ({
        ...dua,
        orderIndex: index
      }))
      
      formData.append("duas", JSON.stringify(formattedDuas))
    }
    await onSubmit(formData) 
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
        {Object.keys(form.formState.errors).length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Please fix the errors below before submitting the form.
            </AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Content Column */}
          <div className="md:col-span-2 space-y-6">
            {/* General Information Card */}
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">General Information</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Amol title" {...field} />
                      </FormControl>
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
                        <Editor
                          value={field.value || ""}
                          onChange={field.onChange}
                          placeholder="Detailed description of the amol..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </Card>

            {/* Categorization Card */}
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Categorization</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <FormField
                  control={form.control}
                  name="amolType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="action">Action</SelectItem>
                          <SelectItem value="duas">Duas</SelectItem>
                          <SelectItem value="dhikr">Dhikr</SelectItem>
                          <SelectItem value="quran">Quran</SelectItem>
                          <SelectItem value="prayer">Prayer</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {watchedAmolType === 'dhikr' && (
                  <FormField
                    control={form.control}
                    name="targetCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Count</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} value={field.value as number} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </Card>


            {/* Duas Card (Conditional) */}
            {watchedAmolType === 'duas' && (
                <DuasForm surahs={surahs} />
            )}

          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Settings</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Active</FormLabel>
                        <FormDescription className="text-xs">
                          Visible to users
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Array.isArray(categories) && categories.map((cat) => (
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
                  name="subCategoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sub Category</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={!watchedCategoryId || filteredSubCategories.length === 0}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select sub category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Array.isArray(filteredSubCategories) && filteredSubCategories.map((sub) => (
                            <SelectItem key={sub.id} value={sub.id}>
                              {sub.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </Card>

            {/* Mechanics Card */}
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Mechanics & Rewards</h3>
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="rewardPoints"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reward Points</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} value={field.value as number} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="completionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequency</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select frequency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="one_time">One Time</SelectItem>
                          <SelectItem value="daily_reset">Daily Reset</SelectItem>
                          <SelectItem value="weekly_reset">Weekly Reset</SelectItem>
                          <SelectItem value="monthly_reset">Monthly Reset</SelectItem>
                          <SelectItem value="yearly_reset">Yearly Reset</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
               
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-semibold mb-4">Media</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <FormLabel>Image</FormLabel>
                  <div className="flex flex-col gap-4">
                    {imagePreview ? (
                      <div className="relative w-full aspect-video rounded-md border overflow-hidden group">
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button type="button" variant="secondary" size="sm" onClick={() => document.getElementById('image-upload')?.click()}>
                            Change Image
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full aspect-video rounded-md border border-dashed flex items-center justify-center bg-muted/50 text-muted-foreground hover:bg-muted/70 transition-colors cursor-pointer" onClick={() => document.getElementById('image-upload')?.click()}>
                        <div className="flex flex-col items-center gap-2">
                          <span className="text-sm">Click to upload image</span>
                        </div>
                      </div>
                    )}
                    <Input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Button variant="outline" type="button" onClick={() => window.history.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Update Amol" : "Create Amol"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
