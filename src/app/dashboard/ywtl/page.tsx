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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Loader2, Plus, MoreHorizontal, Trash2, Play, Eye } from "lucide-react"
import { ywtlService } from "@/lib/api"
import { YwtlVideo } from "@/types/ywtl"

export default function YwtlPage() {
  const router = useRouter()
  const [videos, setVideos] = useState<YwtlVideo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedVideo, setSelectedVideo] = useState<YwtlVideo | null>(null)

  const fetchVideos = async () => {
    setIsLoading(true)
    try {
      const result = await ywtlService.getAll(1, 100) // Fetch first 100 for now
      if (result.success) {
        if (result.data && Array.isArray(result.data.videos)) {
            setVideos(result.data.videos)
        } else {
            setVideos([])
        }
      } else {
        toast.error(result.message || "Failed to fetch videos")
      }
    } catch (error: any) {
      console.error("Error fetching videos:", error)
      toast.error(error.message || "An error occurred while fetching videos")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchVideos()
  }, [])

  const handleDelete = async (id: string) => {
      if (!confirm("Are you sure you want to delete this video?")) return

      try {
          const result = await ywtlService.delete(id)
          if (result.success) {
              toast.success("Video deleted successfully")
              fetchVideos()
          } else {
              toast.error(result.message || "Failed to delete video")
          }
      } catch (error: any) {
          console.error("Error deleting video:", error)
          toast.error(error.message || "An error occurred while deleting video")
      }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">YWTL Videos</h1>
          <p className="text-muted-foreground">
            Manage short videos content.
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/ywtl/create")}>
          <Plus className="mr-2 h-4 w-4" /> Upload Video
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Videos List</CardTitle>
          <CardDescription>
            View and manage all uploaded videos.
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
                  <TableHead>Thumbnail</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Stats</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {videos.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No videos found
                        </TableCell>
                    </TableRow>
                ) : (
                    videos.map((video) => (
                      <TableRow key={video.id}>
                        <TableCell>
                           <div 
                             className="w-16 h-24 bg-muted rounded overflow-hidden relative group cursor-pointer"
                             onClick={() => setSelectedVideo(video)}
                           >
                                {video.thumbnailUrl ? (
                                    <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                                        <Play className="h-6 w-6 text-gray-400" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Play className="h-8 w-8 text-white fill-white" />
                                </div>
                           </div>
                        </TableCell>
                        <TableCell className="font-medium max-w-[200px] truncate" title={video.title}>
                           {video.title}
                           {video.description && <p className="text-xs text-muted-foreground truncate">{video.description}</p>}
                        </TableCell>
                        <TableCell>
                           <div className="text-xs space-y-1">
                               <div>Views: {video.viewsCount}</div>
                               <div>Likes: {video.likesCount}</div>
                               <div>Comments: {video.commentsCount}</div>
                           </div>
                        </TableCell>
                        <TableCell>
                            {new Date(video.createdAt).toLocaleDateString()}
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
                              <DropdownMenuItem onClick={() => router.push(`/dashboard/ywtl/${video.id}`)}>
                                <Eye className="mr-2 h-4 w-4" /> View Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(video.id)}>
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
      <Dialog open={!!selectedVideo} onOpenChange={(open) => !open && setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-none">
            <div className="relative aspect-video w-full flex items-center justify-center bg-black">
                {selectedVideo && (
                    <video 
                        src={selectedVideo.videoUrl} 
                        controls 
                        autoPlay
                        className="w-full h-full object-contain"
                        poster={selectedVideo.thumbnailUrl || undefined}
                    >
                        Your browser does not support the video tag.
                    </video>
                )}
            </div>
            <div className="p-4 bg-background">
                 <h3 className="font-semibold text-lg">{selectedVideo?.title}</h3>
                 {selectedVideo?.description && <p className="text-sm text-muted-foreground mt-1">{selectedVideo.description}</p>}
            </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
