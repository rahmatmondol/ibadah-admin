"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2, ThumbsUp, MessageCircle, Eye, Trash2 } from "lucide-react"
import { ywtlService } from "@/lib/api"
import { toast } from "sonner"
import { YwtlVideo, YwtlComment } from "@/types/ywtl"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

export default function YwtlDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const [video, setVideo] = useState<YwtlVideo | null>(null)
  const [comments, setComments] = useState<YwtlComment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [commentsLoading, setCommentsLoading] = useState(true)

  const fetchVideoDetails = async () => {
    try {
      const result = await ywtlService.getById(id)
      if (result.success) {
        setVideo(result.data)
      } else {
        toast.error("Failed to fetch video details")
        router.push("/dashboard/ywtl")
      }
    } catch (error) {
      console.error("Error fetching video:", error)
      toast.error("Error fetching video details")
      router.push("/dashboard/ywtl")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchComments = async () => {
      try {
          const result = await ywtlService.getComments(id)
          if (result.success) {
              if (result.data && Array.isArray(result.data.comments)) {
                  setComments(result.data.comments)
              } else {
                  setComments([])
              }
          }
      } catch (error) {
          console.error("Error fetching comments:", error)
      } finally {
          setCommentsLoading(false)
      }
  }

  useEffect(() => {
    fetchVideoDetails()
    fetchComments()
  }, [id])

  const handleDeleteComment = async (commentId: string) => {
      if (!confirm("Are you sure you want to delete this comment?")) return

      try {
          const result = await ywtlService.deleteComment(commentId)
          if (result.success) {
              toast.success("Comment deleted")
              fetchComments() // Refresh comments
              // Update video stats locally if needed, or re-fetch video
              if (video) {
                  setVideo({
                      ...video,
                      commentsCount: Math.max(0, video.commentsCount - 1)
                  })
              }
          } else {
              toast.error(result.message || "Failed to delete comment")
          }
      } catch (error: any) {
          console.error("Error deleting comment:", error)
          toast.error("Failed to delete comment")
      }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!video) return null

  return (
    <div className="flex flex-col gap-6 mx-auto w-full max-w-6xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Video Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Video Player & Info */}
        <div className="lg:col-span-2 space-y-6">
             <Card className="overflow-hidden bg-black/5 border-none shadow-none">
                <div className="aspect-[9/16] md:aspect-video w-full bg-black flex items-center justify-center relative rounded-lg overflow-hidden">
                    <video 
                        src={video.videoUrl} 
                        controls 
                        className="w-full h-full object-contain"
                        poster={video.thumbnailUrl || undefined}
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>
             </Card>

             <Card>
                 <CardHeader>
                     <CardTitle className="text-xl">{video.title}</CardTitle>
                 </CardHeader>
                 <CardContent className="space-y-4">
                     <div className="flex items-center gap-6 text-sm text-muted-foreground">
                         <div className="flex items-center gap-2">
                             <Eye className="h-4 w-4" />
                             <span>{video.viewsCount} Views</span>
                         </div>
                         <div className="flex items-center gap-2">
                             <ThumbsUp className="h-4 w-4" />
                             <span>{video.likesCount} Likes</span>
                         </div>
                         <div className="flex items-center gap-2">
                             <MessageCircle className="h-4 w-4" />
                             <span>{video.commentsCount} Comments</span>
                         </div>
                         <div>
                             {new Date(video.createdAt).toLocaleDateString()}
                         </div>
                     </div>
                     <Separator />
                     <div>
                         <h3 className="font-semibold mb-2">Description</h3>
                         <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                             {video.description || "No description provided."}
                         </p>
                     </div>
                 </CardContent>
             </Card>
        </div>

        {/* Right Column: Comments */}
        <div className="lg:col-span-1">
            <Card className="h-full max-h-[calc(100vh-10rem)] flex flex-col">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <MessageCircle className="h-5 w-5" />
                        Comments ({comments.length})
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto pr-2 space-y-4">
                    {commentsLoading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : comments.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground text-sm">
                            No comments yet.
                        </div>
                    ) : (
                        comments.map((comment) => (
                            <div key={comment.id} className="flex gap-3 items-start group">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={comment.user?.profilePicture || undefined} />
                                    <AvatarFallback>{comment.user?.firstName || comment.user?.lastName || "U"}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-semibold">{comment.user?.firstName || comment.user?.lastName || "Unknown User"}</span>
                                        <span className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground break-words">{comment.content}</p>
                                </div>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                                    onClick={() => handleDeleteComment(comment.id)}
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
