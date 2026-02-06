"use client"

import { useState } from "react"
import { useFieldArray, useFormContext } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  FormControl,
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
import { Plus, Trash2 } from "lucide-react"
import { Surah } from "@/types/quran"
import { quranService } from "@/lib/api"
import { toast } from "sonner"

interface DuasFormProps {
  surahs: Surah[]
}

export function DuasForm({ surahs }: DuasFormProps) {
  const form = useFormContext()
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "duas",
  })
  
  const [ayahOptions, setAyahOptions] = useState<Record<number, any[]>>({})

  const fetchAyahsForSurah = async (index: number, surahNumber: number) => {
      try {
          const result = await quranService.getAyahsBySurah(surahNumber)
          if (result.success && result.data && Array.isArray(result.data.ayahs)) {
              setAyahOptions(prev => ({
                  ...prev,
                  [index]: result.data.ayahs
              }))
              return result.data.ayahs
          }
      } catch (error) {
          console.error("Failed to fetch ayahs", error)
          toast.error("Failed to fetch ayahs")
      }
      return []
  }

  const handleSurahChange = async (index: number, value: string) => {
      const surahNumber = Number(value)
      form.setValue(`duas.${index}.surahNumber`, surahNumber)
      form.setValue(`duas.${index}.ayahNumber`, undefined) // Reset ayah selection
      
      await fetchAyahsForSurah(index, surahNumber)
  }

  const handleAyahChange = (index: number, ayahNumber: number) => {
      form.setValue(`duas.${index}.ayahNumber`, ayahNumber)
      
      const ayahs = ayahOptions[index] || []
      const ayah = ayahs.find((a: any) => a.numberInSurah === ayahNumber)
      
      if (ayah) {
          form.setValue(`duas.${index}.text`, ayah.text)
          const translation = ayah.translations?.en || ""
          form.setValue(`duas.${index}.translation`, translation)
          
          const surahNumber = form.getValues(`duas.${index}.surahNumber`)
          const surah = surahs.find(s => s.number === surahNumber)
          const surahName = surah ? surah.englishName : `Surah ${surahNumber}`
          form.setValue(`duas.${index}.reference`, `${surahName} ${surahNumber}:${ayahNumber}`)
          
          if (ayah.audioUrl) {
               form.setValue(`duas.${index}.audioUrl`, ayah.audioUrl.trim())
          }
      }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Duas</h3>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={() => append({ label: "", text: "", translation: "", reference: "" })}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Dua
        </Button>
      </div>
      <div className="space-y-6">
        {fields.map((field, index) => (
          <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name={`duas.${index}.label`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Label</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Ayatul Kursi" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`duas.${index}.reference`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Al-Baqarah 2:255" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`duas.${index}.surahNumber`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Surah</FormLabel>
                    <Select 
                      onValueChange={(value) => handleSurahChange(index, value)} 
                      value={field.value ? String(field.value) : undefined}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Surah" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {surahs.map((surah) => (
                          <SelectItem key={surah.id} value={String(surah.number)}>
                            {surah.number}. {surah.englishName} ({surah.name})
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
                name={`duas.${index}.ayahNumber`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ayah Number</FormLabel>
                     <Select 
                      onValueChange={(value) => handleAyahChange(index, Number(value))} 
                      value={field.value ? String(field.value) : undefined}
                      disabled={!form.getValues(`duas.${index}.surahNumber`) || !ayahOptions[index]}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Ayah" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ayahOptions[index]?.map((ayah: any) => (
                          <SelectItem key={ayah.id} value={String(ayah.numberInSurah)}>
                             {ayah.numberInSurah}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
                control={form.control}
                name={`duas.${index}.audioUrl`}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Audio URL</FormLabel>
                        <FormControl>
                            <div className="flex flex-col gap-2">
                                <Input placeholder="https://..." {...field} />
                                {field.value && (
                                    <audio controls className="w-full mt-2" key={field.value}>
                                        <source src={field.value} type="audio/mpeg" />
                                        Your browser does not support the audio element.
                                    </audio>
                                )}
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
              control={form.control}
              name={`duas.${index}.text`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Arabic Text</FormLabel>
                  <FormControl>
                    <Editor 
                      value={field.value || ""} 
                      onChange={field.onChange}
                      placeholder="Arabic text..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name={`duas.${index}.translation`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Translation</FormLabel>
                  <FormControl>
                    <Editor 
                      value={field.value || ""} 
                      onChange={field.onChange}
                      placeholder="Translation..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ))}
        {fields.length === 0 && (
          <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg">
            No duas added yet. Click "Add Dua" to start.
          </div>
        )}
      </div>
    </Card>
  )
}
