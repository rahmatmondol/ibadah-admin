"use client"

import { useState } from "react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2, Plus, Trash2, CheckCircle2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const testFormSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }),
  passingScore: z.coerce.number().min(0).max(100).default(70),
  questions: z.array(z.object({
    question: z.string().min(1, { message: "Question is required." }),
    options: z.array(z.string().min(1, { message: "Option cannot be empty." })).min(2, { message: "At least 2 options are required." }),
    correctAnswer: z.coerce.number().min(1),
  })).min(1, { message: "At least one question is required." }),
})

type TestFormValues = z.infer<typeof testFormSchema>

interface TestFormProps {
  onSubmit: (data: TestFormValues) => Promise<void>
  isLoading?: boolean
  initialData?: Partial<TestFormValues>
}

export function TestForm({ onSubmit, isLoading, initialData }: TestFormProps) {
  const form = useForm<TestFormValues>({
    resolver: zodResolver(testFormSchema) as any,
    defaultValues: {
      title: initialData?.title || "",
      passingScore: initialData?.passingScore || 70,
      questions: initialData?.questions || [
        {
          question: "",
          options: ["", "", "", ""],
          correctAnswer: 1,
        }
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "questions",
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Test Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Chapter 1 Review" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="passingScore"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Passing Score (%)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormDescription>
                  Percentage required to pass the test.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Questions</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ question: "", options: ["", "", "", ""], correctAnswer: 1 })}
            >
              <Plus className="mr-2 h-4 w-4" /> Add Question
            </Button>
          </div>

          {fields.map((field, index) => (
            <Card key={field.id} className="relative">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Question {index + 1}</CardTitle>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name={`questions.${index}.question`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Question Text</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter the question..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-3">
                  <FormLabel>Options (Select the correct one)</FormLabel>
                  {form.watch(`questions.${index}.options`).map((_, optIndex) => (
                    <div key={optIndex} className="flex items-center gap-2">
                      <div className="flex-shrink-0">
                        <input
                          type="radio"
                          name={`questions.${index}.correctAnswer`}
                          checked={form.watch(`questions.${index}.correctAnswer`) === optIndex + 1}
                          onChange={() => form.setValue(`questions.${index}.correctAnswer`, optIndex + 1)}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name={`questions.${index}.options.${optIndex}`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input 
                                placeholder={`Option ${String.fromCharCode(65 + optIndex)}`} 
                                {...field} 
                                className={form.watch(`questions.${index}.correctAnswer`) === optIndex + 1 ? "border-green-500 ring-green-500" : ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {form.watch(`questions.${index}.correctAnswer`) === optIndex + 1 && (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-end gap-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Update Test" : "Create Test"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
