import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { parentService, InvoiceDto } from '../../api/parent.service'
import toast from 'react-hot-toast'

export default function ParentPaymentsPage() {
  const queryClient = useQueryClient()
  const { data: invoices, isLoading } = useQuery({
    queryKey: ['parent-invoices'],
    queryFn: () => parentService.listInvoices(),
  })
  const [pollingInvoiceId, setPollingInvoiceId] = useState<string | null>(null)

  // Poll invoice status after payment
  useEffect(() => {
    if (!pollingInvoiceId) return

    const interval = setInterval(async () => {
      try {
        const invoice = await parentService.getInvoice(pollingInvoiceId)
        if (invoice.status === 'PAID' || invoice.status === 'FAILED') {
          setPollingInvoiceId(null)
          queryClient.invalidateQueries({ queryKey: ['parent-invoices'] })
          if (invoice.status === 'PAID') {
            toast.success('Payment successful! Enrollment confirmed.')
          } else {
            toast.error('Payment failed. Please try again.')
          }
        }
      } catch (error) {
        console.error('Error polling invoice:', error)
      }
    }, 2000) // Poll every 2 seconds

    return () => clearInterval(interval)
  }, [pollingInvoiceId, queryClient])

  const handlePay = (invoice: InvoiceDto) => {
    if (!invoice.payment_url) {
      toast.error('Payment URL not available')
      return
    }
    setPollingInvoiceId(invoice.id)
    window.open(invoice.payment_url, '_blank')
    toast.loading('Opening payment page...')
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'text-green-600 bg-green-50'
      case 'PENDING': return 'text-yellow-600 bg-yellow-50'
      case 'FAILED': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading invoices...</div>
      </div>
    )
  }

  if (!invoices || invoices.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">No invoices found</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Invoices & Payments</h1>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paid At
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                    {invoice.id.substring(0, 8)}...
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.amount?.toLocaleString()} {invoice.currency || 'UZS'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {invoice.paidAt ? new Date(invoice.paidAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {invoice.status === 'PENDING' && invoice.payment_url && (
                      <button
                        onClick={() => handlePay(invoice)}
                        disabled={pollingInvoiceId === invoice.id}
                        className="text-indigo-600 hover:text-indigo-900 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {pollingInvoiceId === invoice.id ? 'Processing...' : 'Pay'}
                      </button>
                    )}
                    {invoice.status === 'PAID' && (
                      <span className="text-green-600">✓ Paid</span>
                    )}
                    {invoice.status === 'FAILED' && invoice.payment_url && (
                      <button
                        onClick={() => handlePay(invoice)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
