import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { schoolAdminService } from '../../api/schoolAdmin.service'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

export default function FinancePage() {
  const schoolId = localStorage.getItem('demo_school_id') || localStorage.getItem('current_school_id') || ''
  const qc = useQueryClient()
  const [showExpenseForm, setShowExpenseForm] = useState(false)

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['finance-summary', schoolId],
    queryFn: () => schoolAdminService.getFinanceSummary(schoolId),
    enabled: !!schoolId
  })

  const { data: expenses, isLoading: expensesLoading } = useQuery({
    queryKey: ['expenses', schoolId],
    queryFn: () => schoolAdminService.listExpenses(schoolId),
    enabled: !!schoolId
  })

  const createExpense = useMutation({
    mutationFn: (body: any) => schoolAdminService.createExpense(schoolId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses', schoolId] })
      qc.invalidateQueries({ queryKey: ['finance-summary', schoolId] })
      setShowExpenseForm(false)
      toast.success('Expense created')
    },
    onError: () => toast.error('Failed to create expense')
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    createExpense.mutate({
      vendor: formData.get('vendor'),
      amount: parseFloat(formData.get('amount') as string),
      category: formData.get('category'),
      expense_date: formData.get('expense_date') || new Date().toISOString().split('T')[0],
      receipt_url: formData.get('receipt_url') || undefined
    })
  }

  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const to = new Date().toISOString().split('T')[0]
      
      const blob = await schoolAdminService.exportFinance(schoolId, from, to, format)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `finance_export_${from}_${to}.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success(`Finance data exported as ${format.toUpperCase()}`)
    } catch (error: any) {
      toast.error(error.message || 'Failed to export finance data')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Finance</h1>
        <div className="flex gap-2">
          <div className="relative group">
            <button className="btn btn-secondary flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button
                onClick={() => handleExport('csv')}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FileText className="h-4 w-4" />
                Export as CSV
              </button>
              <button
                onClick={() => handleExport('xlsx')}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Export as XLSX
              </button>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setShowExpenseForm(true)}>Add Expense</button>
        </div>
      </div>

      {/* Summary Cards */}
      {summaryLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="bg-gray-200 animate-pulse h-24 rounded" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Total Income</div>
            <div className="text-2xl font-bold text-green-600">{summary?.total_income?.toLocaleString() || '0'} UZS</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Total Expenses</div>
            <div className="text-2xl font-bold text-red-600">{summary?.total_expenses?.toLocaleString() || '0'} UZS</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Pending Salaries</div>
            <div className="text-2xl font-bold text-orange-600">{summary?.pending_salaries?.toLocaleString() || '0'} UZS</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Net Balance</div>
            <div className={`text-2xl font-bold ${(summary?.net_balance || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {summary?.net_balance?.toLocaleString() || '0'} UZS
            </div>
          </div>
        </div>
      )}

      {/* Expenses List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">Expenses</h2>
        </div>
        {expensesLoading ? (
          <div className="p-4 text-center text-gray-500">Loading expenses...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receipt</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenses?.map((exp: any) => (
                  <tr key={exp.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{exp.expenseDate || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{exp.vendor}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">{exp.category}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">{exp.amount?.toLocaleString()} UZS</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {exp.receiptUrl ? (
                        <a href={exp.receiptUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
                {(!expenses || expenses.length === 0) && (
                  <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500">No expenses found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Expense Form Modal */}
      {showExpenseForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Add Expense</h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Vendor *</label>
                  <input name="vendor" required className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Amount *</label>
                  <input name="amount" type="number" step="0.01" required className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category *</label>
                  <select name="category" required className="w-full border rounded px-3 py-2">
                    <option value="">Select category</option>
                    <option value="RENT">Rent</option>
                    <option value="SUPPLIES">Supplies</option>
                    <option value="UTILITIES">Utilities</option>
                    <option value="MAINTENANCE">Maintenance</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <input name="expense_date" type="date" className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Receipt URL</label>
                  <input name="receipt_url" type="url" className="w-full border rounded px-3 py-2" placeholder="https://..." />
                </div>
              </div>
              <div className="flex gap-2 mt-6">
                <button type="submit" className="btn btn-primary flex-1" disabled={createExpense.isPending}>
                  {createExpense.isPending ? 'Creating...' : 'Create'}
                </button>
                <button type="button" className="btn flex-1" onClick={() => setShowExpenseForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

