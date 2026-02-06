"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Loader2, ArrowLeft, Calendar, Trophy, Users, CheckCircle2, Bookmark, Share2, Edit, Trash2 } from "lucide-react"
import { amolService } from "@/lib/api"
import { getCleanImageUrl } from "@/lib/utils"
import { Amol, AmolDetailResponse } from "@/types/amol"

export default function AmolDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  // Unwrap params using React.use()
  const resolvedParams = use(params)
  const id = resolvedParams.id

  const [amol, setAmol] = useState<Amol | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchAmolDetails = async () => {
      setIsLoading(true)
      try {
        const result: AmolDetailResponse = await amolService.getById(id)

        if (result.success) {
          setAmol(result.data)
        } else {
          toast.error(result.message || "Failed to fetch amol details")
          router.push("/dashboard/amols")
        }
      } catch (error: any) {
        console.error("Error fetching amol details:", error)
        toast.error(error.message || "An error occurred while fetching amol details")
        router.push("/dashboard/amols")
      } finally {
        setIsLoading(false)
      }
    }

    if (id) {
      fetchAmolDetails()
    }
  }, [id, router])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!amol) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <h2 className="text-xl font-semibold">Amol not found</h2>
        <Button variant="outline" onClick={() => router.push("/dashboard/amols")}>
          Back to Amols
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{amol.title}</h1>

        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard/amols/${amol.id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" /> Edit
          </Button>
          <Button variant="destructive" size="sm">
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {amol.imageUrl && (
                <div className="relative w-full h-64 rounded-lg overflow-hidden border">
                  <img
                    src={getCleanImageUrl(amol.imageUrl)}
                    alt={amol.title}
                    className="object-cover w-full h-full"
                  />
                </div>
              )}
              <div 
                className="text-muted-foreground prose prose-sm dark:prose-invert max-w-none break-words"
                dangerouslySetInnerHTML={{ __html: amol.description || "No description provided." }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Completion Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-muted-foreground">Target</span>
                  <span className="text-lg font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    {amol.targetCount} {amol.targetUnit}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-muted-foreground">Frequency</span>
                  <span className="text-lg font-semibold capitalize flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    {amol.completionType.replace("_", " ")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {amol.juzs && amol.juzs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Juz Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {amol.juzs.map((juz) => (
                    <div key={juz.id} className="border rounded-md p-3 text-sm space-y-1">
                      <div className="font-semibold">{juz.name}</div>
                      <div className="text-muted-foreground">Number: {juz.number}</div>
                      {juz.surahCount && <div>Surah Count: {juz.surahCount}</div>}
                      <div className="text-xs text-muted-foreground mt-2">
                        <div>Start: Surah {juz.startSurahNumber}, Ayah {juz.startAyahNumber}</div>
                        <div>End: Surah {juz.endSurahNumber}, Ayah {juz.endAyahNumber}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            {amol.duas && amol.duas.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Duas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {amol.duas.map((dua, index) => (
                      <div key={dua.id} className="border-b pb-4 last:border-0 last:pb-0">
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-semibold text-lg">{dua.label}</h3>
                          <Badge variant="outline">#{dua.orderIndex + 1}</Badge>
                        </div>
                        <div className="space-y-2">
                          <p className="text-right font-arabic text-xl leading-relaxed dir-rtl" dangerouslySetInnerHTML={{ __html: dua.text || ".." }}></p>
                          <p className="text-sm text-muted-foreground italic" dangerouslySetInnerHTML={{ __html: dua.translation || ".." }}></p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                            <span className="font-medium">Reference:</span> {dua.reference}
                            {dua.surahNumber && dua.ayahNumber && (
                              <span>(Surah {dua.surahNumber}, Ayah {dua.ayahNumber})</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">Reward Points</span>
                </div>
                <span className="font-bold">{amol.rewardPoints}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium">Participants</span>
                </div>
                <span className="font-bold">{amol.participantCount}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium">Type</span>
                </div>
                <span className="font-bold capitalize">{amol.amolType}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created at</span>
                <span className="font-medium truncate max-w-[150px]">{new Date(amol.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category</span>
                <span className="font-medium truncate max-w-[150px]">{amol.category.name}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
