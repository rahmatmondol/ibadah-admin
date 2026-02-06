"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
import { Loader2, ArrowLeft, Upload } from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { ywtlService } from "@/lib/api"

const ywtlFormSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }),
  description: z.string().optional(),
})

type YwtlFormValues = z.infer<typeof ywtlFormSchema>

export default function CreateYwtlPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  
  const form = useForm<YwtlFormValues>({
    resolver: zodResolver(ywtlFormSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  })

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const validTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/webm']
      if (!validTypes.includes(file.type)) {
          toast.error("Invalid video format. Please upload mp4, mpeg, mov, or webm.")
          return
      }
      setVideoFile(file)
    }
  }

  const handleSubmit = async (values: YwtlFormValues) => {
    if (!videoFile) {
        toast.error("Please upload a video file")
        return
    }

    setIsLoading(true)
    const formData = new FormData()
    
    formData.append("title", values.title)
    if (values.description) formData.append("description", values.description)
    formData.append("video", videoFile)

    try {
      const result = await ywtlService.create(formData)
      if (result.success) {
        toast.success("Video uploaded successfully")
        router.push("/dashboard/ywtl")
      } else {
        toast.error(result.message || "Failed to upload video")
      }
    } catch (error: any) {
      console.error("Error uploading video:", error)
      toast.error(error.message || "An error occurred while uploading video")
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
        <h1 className="text-2xl font-bold tracking-tight">Upload Video</h1>
      </div>

      <div className="bg-card rounded-lg border p-6 shadow-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                            <Input placeholder="Video title" {...field} />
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
                            <Textarea 
                                placeholder="Video description..." 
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
                              <FormLabel>Video File <span className="text-destructive">*</span></FormLabel>
                              <div className="flex flex-col gap-4">
                                  <div className="w-full aspect-[9/16] rounded-md border border-dashed flex items-center justify-center bg-muted/50 text-muted-foreground hover:bg-muted/70 transition-colors cursor-pointer relative" onClick={() => document.getElementById('video-upload')?.click()}>
                                      {videoFile ? (
                                          <div className="text-center p-4">
                                              <p className="text-sm font-medium text-primary mb-2">Selected:</p>
                                              <p className="text-xs break-all">{videoFile.name}</p>
                                              <p className="text-xs text-muted-foreground mt-1">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                                          </div>
                                      ) : (
                                          <div className="flex flex-col items-center gap-2 p-4 text-center">
                                              <Upload className="h-8 w-8 mb-2" />
                                              <span className="text-sm">Click to upload video</span>
                                              <span className="text-xs text-muted-foreground">MP4, MPEG, MOV, WEBM</span>
                                          </div>
                                      )}
                                  </div>
                                  <Input id="video-upload" type="file" accept="video/mp4,video/mpeg,video/quicktime,video/webm" className="hidden" onChange={handleVideoChange} />
                              </div>
                          </div>
                       </div>
                    </Card>
                </div>
            </div>

            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Upload Video
            </Button>
          </form>
        </Form>
      </div>
    </div>
  )
}
