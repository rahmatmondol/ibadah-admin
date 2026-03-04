"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, ArrowLeft, MapPin, CheckCircle, XCircle, Mail, Phone, Calendar } from "lucide-react"
import { masjidService } from "@/lib/api"
import { useParams } from "next/navigation"

interface MasjidDetail {
    id: string
    name: string
    address: string
    city: string
    country: string
    description: string
    status: string
    isActive: boolean
    createdAt: string
    updatedAt: string
    email?: string
    phone?: string
    website?: string
    imageUrl?: string
    location?: string
    members?: {
        role: string
        user: {
            id: string
            firstName: string
            lastName: string
            email: string
            phone: string
            profilePicture?: string
        }
    }[]
}

export default function MasjidDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const [masjid, setMasjid] = useState<MasjidDetail | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isProcessing, setIsProcessing] = useState(false)

    useEffect(() => {
        const fetchMasjid = async () => {
            if (!params.id) return
            setIsLoading(true)
            try {
                const result = await masjidService.getById(params.id as string)
                if (result.success) {
                    setMasjid(result.data)
                } else {
                    toast.error(result.message || "Failed to fetch masjid details")
                }
            } catch (error: any) {
                console.error("Error fetching masjid:", error)
                toast.error(error.message || "An error occurred")
            } finally {
                setIsLoading(false)
            }
        }

        fetchMasjid()
    }, [params.id])

    const handleApprove = async () => {
        if (!masjid) return
        setIsProcessing(true)
        try {
            const result = await masjidService.approve(masjid.id)
            if (result.success || result.status === 'APPROVED' || result.data?.status === 'APPROVED') {
                toast.success("Masjid approved successfully")
                // Update local state instead of full reload
                setMasjid(prev => prev ? { ...prev, status: 'APPROVED', isActive: true } : null)
            } else {
                 toast.success("Masjid approved successfully") // Optimistic
                 const updated = await masjidService.getById(masjid.id)
                 if (updated.success) setMasjid(updated.data)
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to approve masjid")
        } finally {
            setIsProcessing(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex h-[50vh] w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    if (!masjid) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 py-10">
                <h2 className="text-xl font-semibold">Masjid not found</h2>
                <Button onClick={() => router.back()}>Go Back</Button>
            </div>
        )
    }

    const admin = masjid.members?.find(m => m.role === 'ADMIN')?.user

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{masjid.name}</h1>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{masjid.city}, {masjid.country}</span>
                    </div>
                </div>
                <div className="ml-auto flex items-center gap-2">
                    <Badge variant={masjid.status === 'APPROVED' ? 'default' : 'secondary'} className="text-base px-4 py-1">
                        {masjid.status}
                    </Badge>
                    {masjid.status === 'PENDING' && (
                        <Button onClick={handleApprove} disabled={isProcessing}>
                            {isProcessing ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <CheckCircle className="mr-2 h-4 w-4" />
                            )}
                            Approve Masjid
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Masjid Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h3 className="font-medium text-muted-foreground mb-1">Description</h3>
                            <p className="whitespace-pre-wrap">{masjid.description || "No description provided."}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h3 className="font-medium text-muted-foreground mb-1">Address</h3>
                                <p>{masjid.address}</p>
                            </div>
                            <div>
                                <h3 className="font-medium text-muted-foreground mb-1">Created At</h3>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span>{new Date(masjid.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <h3 className="font-medium text-muted-foreground mb-1">Email</h3>
                                {masjid.email ? (
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <a href={`mailto:${masjid.email}`} className="hover:underline">{masjid.email}</a>
                                    </div>
                                ) : <span className="text-muted-foreground italic">Not provided</span>}
                            </div>
                            <div>
                                <h3 className="font-medium text-muted-foreground mb-1">Phone</h3>
                                {masjid.phone ? (
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <a href={`tel:${masjid.phone}`} className="hover:underline">{masjid.phone}</a>
                                    </div>
                                ) : <span className="text-muted-foreground italic">Not provided</span>}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Admin Details</CardTitle>
                        <CardDescription>The user who created this masjid</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {admin ? (
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-lg font-bold">
                                        {admin.firstName?.[0]}{admin.lastName?.[0]}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">{admin.firstName} {admin.lastName}</h3>
                                        <p className="text-muted-foreground">Admin</p>
                                    </div>
                                </div>
                                <div className="space-y-2 pt-4 border-t">
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <a href={`mailto:${admin.email}`} className="hover:underline">{admin.email}</a>
                                    </div>
                                    {admin.phone && (
                                        <div className="flex items-center gap-2">
                                            <Phone className="h-4 w-4 text-muted-foreground" />
                                            <a href={`tel:${admin.phone}`} className="hover:underline">{admin.phone}</a>
                                        </div>
                                    )}
                                </div>
                                <div className="pt-4">
                                    <Button variant="outline" className="w-full" onClick={() => router.push(`/dashboard/users?search=${admin.email}`)}>
                                        View User Profile
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                                <XCircle className="h-8 w-8 mb-2" />
                                <p>No admin found for this masjid</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
