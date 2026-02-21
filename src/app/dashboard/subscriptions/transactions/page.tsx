"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { subscriptionService } from "@/lib/api"
import { Transaction } from "@/types/subscription"
import { format } from "date-fns"

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const limit = 20

  const fetchTransactions = async () => {
    setIsLoading(true)
    try {
      const result = await subscriptionService.getAllTransactions(page, limit)
      
      let txsData: Transaction[] = []

      if (Array.isArray(result)) {
        txsData = result
      } else if (result.data && Array.isArray(result.data)) {
        txsData = result.data
      } else if (result.data?.transactions && Array.isArray(result.data.transactions)) {
        txsData = result.data.transactions
      } else if (result.transactions && Array.isArray(result.transactions)) {
        txsData = result.transactions
      }

      setTransactions(txsData)

      if (!txsData.length && result.success === false) {
        toast.error(result.message || "Failed to fetch transactions")
      }
    } catch (error: any) {
      console.error("Error fetching transactions:", error)
      toast.error("Error fetching transactions")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [page])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "default" // or success/green if available
      case "failed": return "destructive"
      case "pending": return "outline"
      case "refunded": return "secondary"
      default: return "secondary"
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground">
          View all subscription payment transactions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transactions History</CardTitle>
          <CardDescription>
            List of all transactions.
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
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No transactions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions.map((tx) => (
                    <TableRow key={tx._id || tx.transactionId}>
                      <TableCell className="font-mono text-xs">
                        {JSON.parse(tx.metadata || "{}").paymentToken || "-"}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{tx.user?.email || tx.userId}</div>
                      </TableCell>
                      <TableCell>${tx.amount}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(tx.status) as any}>
                          {tx.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{tx.paymentMethod}</TableCell>
                      <TableCell>{tx.createdAt ? format(new Date(tx.createdAt), "PP p") : "-"}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
