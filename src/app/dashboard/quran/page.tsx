"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Loader2, DownloadCloud } from "lucide-react"
import { quranService } from "@/lib/api"
import { Juz, Surah } from "@/types/quran"
import { toast } from "sonner"

export default function QuranPage() {
  const [juzs, setJuzs] = useState<Juz[]>([])
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [isLoadingJuzs, setIsLoadingJuzs] = useState(true)
  const [isLoadingSurahs, setIsLoadingSurahs] = useState(true)
  const [importingJuzId, setImportingJuzId] = useState<number | null>(null)

  // Generate all 30 Juzs list
  const allJuzs = Array.from({ length: 30 }, (_, i) => {
      const juzNumber = i + 1
      const existingJuz = juzs.find(j => j.number === juzNumber)
      return {
          number: juzNumber,
          name: existingJuz?.name || `Juz ${juzNumber}`,
          id: existingJuz?.id,
          surahCount: existingJuz?.surahCount || 0,
          startSurahNumber: existingJuz?.startSurahNumber || 0,
          startAyahNumber: existingJuz?.startAyahNumber || 0,
          endSurahNumber: existingJuz?.endSurahNumber || 0,
          endAyahNumber: existingJuz?.endAyahNumber || 0,
          isImported: !!existingJuz
      }
  })

  useEffect(() => {
    const fetchJuzs = async () => {
      try {
        const result = await quranService.getJuzs()
        if (result.success) {
          setJuzs(result.data)
        }
      } catch (error) {
        console.error("Failed to fetch juzs", error)
        toast.error("Failed to fetch juzs")
      } finally {
        setIsLoadingJuzs(false)
      }
    }
    fetchJuzs()
  }, [])

  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const result = await quranService.getSurahs()
        if (result.success) {
          setSurahs(result.data)
        }
      } catch (error) {
        console.error("Failed to fetch surahs", error)
        toast.error("Failed to fetch surahs")
      } finally {
        setIsLoadingSurahs(false)
      }
    }
    fetchSurahs()
  }, [])

  const handleImportJuz = async (juzNumber: number) => {
    setImportingJuzId(juzNumber)
    try {
        const result = await quranService.importJuz(juzNumber)
        if (result.success) {
            toast.success(`Juz ${juzNumber} imported successfully`)
        } else {
            toast.error(result.message || `Failed to import Juz ${juzNumber}`)
        }
    } catch (error: any) {
        console.error("Error importing juz:", error)
        toast.error(`Error importing Juz ${juzNumber}`)
    } finally {
        setImportingJuzId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quran Management</h1>
          <p className="text-muted-foreground">
            View and manage Juzs and Surahs.
          </p>
        </div>
      </div>

      <Tabs defaultValue="juzs" className="w-full">
        <TabsList>
          <TabsTrigger value="juzs">Juzs</TabsTrigger>
          <TabsTrigger value="surahs">Surahs</TabsTrigger>
        </TabsList>
        <TabsContent value="juzs">
          <Card>
            <CardHeader>
              <CardTitle>Juz List</CardTitle>
              <CardDescription>
                Overview of all 30 Juzs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingJuzs ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Number</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Surah Count</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allJuzs.map((juz) => (
                      <TableRow key={juz.number}>
                        <TableCell>{juz.number}</TableCell>
                        <TableCell>{juz.name}</TableCell>
                        <TableCell>{juz.surahCount || '-'}</TableCell>
                        <TableCell className="text-right">
                          {juz.isImported ? (
                            <div className="flex items-center justify-end text-green-600 gap-2">
                                <span className="text-sm font-medium">Imported</span>
                            </div>
                          ) : (
                            <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleImportJuz(juz.number)}
                                disabled={importingJuzId === juz.number}
                            >
                                {importingJuzId === juz.number ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                <>
                                    <DownloadCloud className="h-4 w-4 mr-2" />
                                    Import
                                </>
                                )}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="surahs">
          <Card>
            <CardHeader>
              <CardTitle>Surah List</CardTitle>
              <CardDescription>
                Overview of all 114 Surahs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingSurahs ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Number</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>English Name</TableHead>
                      <TableHead>Ayahs</TableHead>
                      <TableHead>Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {surahs.map((surah) => (
                      <TableRow key={surah.id}>
                        <TableCell className="font-medium">{surah.number}</TableCell>
                        <TableCell>{surah.name}</TableCell>
                        <TableCell>
                            <div className="flex flex-col">
                                <span>{surah.englishName}</span>
                                <span className="text-xs text-muted-foreground">{surah.englishNameTranslation}</span>
                            </div>
                        </TableCell>
                        <TableCell>{surah.numberOfAyahs}</TableCell>
                        <TableCell className="capitalize">{surah.revelationType}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
