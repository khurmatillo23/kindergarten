import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import toast from 'react-hot-toast'

export default function PayrollPage() {
  const schoolId = localStorage.getItem('demo_school_id') || localStorage.getItem('current_school_id') || ''
  const qc = useQueryClient()
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [showMarkPaid, setShowMarkPaid] = useState<string | null>(null)

  const { data: payroll, isLoading } = useQuery({
    queryKey: ['payroll', schoolId],
    queryFn: () => schoolAdminService.listPayroll(schoolId),
    enabled: !!schoolId
  })

  const processPayroll = useMutation({
    mutationFn: () => schoolAdminService.processPayroll(schoolId, selectedYear, selectedMonth),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payroll', schoolId] })
      toast.success('Payroll processed successfully')
    },
    onError: () => toast.error('Failed to process payroll')
  })

  const approvePayroll = useMutation({
    mutationFn: (paymentId: string) => schoolAdminService.approvePayroll(paymentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payroll', schoolId] })
      toast.success('Payroll approved')
    }
  })

  const markPaid = useMutation({
    mutationFn: ({ paymentId, receiptUrl }: { paymentId: string; receiptUrl?: string }) =>
      schoolAdminService.markPayrollPaid(paymentId, receiptUrl),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payroll', schoolId] })
      setShowMarkPaid(null)
      toast.success('Marked as paid')
    }
  })

  const filteredPayroll = payroll?.filter((p: any) => {
    const periodYear = new Date(p.periodStart).getFullYear()
    const periodMonth = new Date(p.periodStart).getMonth() + 1
    return periodYear === selectedYear && periodMonth === selectedMonth
  }) || []

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800'
      case 'APPROVED': return 'bg-blue-100 text-blue-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const parseDeductions = (json: string) => {
    try {
      return JSON.parse(json || '{}')
    } catch {
      return {}
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Payroll</h1>
        <div className="flex gap-2 items-center">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="border rounded px-3 py-2"
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="border rounded px-3 py-2"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
              <option key={month} value={month}>{new Date(2000, month - 1).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            onClick={() => processPayroll.mutate()}
            disabled={processPayroll.isPending}
          >
            {processPayroll.isPending ? 'Processing...' : 'Process Payroll'}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading payroll...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gross</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deductions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPayroll.map((payment: any) => {
                  const deductions = parseDeductions(payment.deductionsJson)
                  return (
                    <tr key={payment.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{payment.teacherId?.substring(0, 8)}...</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {payment.periodStart} - {payment.periodEnd}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{payment.grossAmount?.toLocaleString()} UZS</td>
                      <td className="px-6 py-4 text-sm">
                        <div className="space-y-1">
                          {Object.entries(deductions).map(([key, val]: [string, any]) => (
                            <div key={key} className="text-xs">
                              {key}: {val?.toLocaleString()} UZS
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">{payment.netAmount?.toLocaleString()} UZS</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded text-xs ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          {payment.status === 'PENDING' && (
                            <button
                              className="text-blue-600 hover:underline"
                              onClick={() => approvePayroll.mutate(payment.id)}
                            >
                              Approve
                            </button>
                          )}
                          {(payment.status === 'PENDING' || payment.status === 'APPROVED') && (
                            <button
                              className="text-green-600 hover:underline"
                              onClick={() => setShowMarkPaid(payment.id)}
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredPayroll.length === 0 && (
                  <tr><td colSpan={7} className="px-6 py-4 text-center text-gray-500">No payroll entries for this period</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mark Paid Modal */}
      {showMarkPaid && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Mark as Paid</h2>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              markPaid.mutate({
                paymentId: showMarkPaid,
                receiptUrl: formData.get('receipt_url') as string || undefined
              })
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Receipt URL (optional)</label>
                <input name="receipt_url" type="url" className="w-full border rounded px-3 py-2" placeholder="https://..." />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary flex-1" disabled={markPaid.isPending}>
                  {markPaid.isPending ? 'Saving...' : 'Mark Paid'}
                </button>
                <button type="button" className="btn flex-1" onClick={() => setShowMarkPaid(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

