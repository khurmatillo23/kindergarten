import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { listPlans, listSubscriptions, subscribePlan, type Plan } from '../lib/api'
import OnboardingGuide from '../components/OnboardingGuide'
import { useSnackbar } from '../components/SnackbarProvider'

export default function SchoolBilling() {
  const [schoolId, setSchoolId] = useState(localStorage.getItem('demo_school_id') || '')
  const { notify } = useSnackbar()

  const plans = useQuery({ queryKey: ['plans'], queryFn: listPlans })
  const subs = useQuery({ queryKey: ['subs', schoolId], queryFn: () => listSubscriptions(schoolId), enabled: !!schoolId })

  const subscribe = useMutation({
    mutationFn: ({ planId }: { planId: string }) => subscribePlan(schoolId, planId),
    onSuccess: () => { subs.refetch(); notify('Subscribed successfully', 'success') },
    onError: () => notify('Subscription failed', 'error')
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <OnboardingGuide userType={'SCHOOL'} />
      <h1 className="text-2xl font-semibold mb-4">Billing & Subscription</h1>

      <div className="mb-4">
        <input className="border rounded px-3 py-2" placeholder="School ID" value={schoolId} onChange={e => { setSchoolId(e.target.value); localStorage.setItem('demo_school_id', e.target.value) }} />
      </div>

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Current Subscription</h2>
        {!schoolId && <div className="text-gray-600">Enter a School ID to view subscriptions.</div>}
        {subs.isLoading && <div className="text-gray-600">Loading…</div>}
        {subs.data && subs.data.length > 0 ? (
          <div className="border rounded p-4 bg-white">
            <div className="font-medium">{subs.data[0].planName}</div>
            <div className="text-sm text-gray-600">Status: {subs.data[0].status}</div>
            <div className="text-sm text-gray-600">Period: {subs.data[0].startDate} → {subs.data[0].endDate}</div>
          </div>
        ) : schoolId ? (
          <div className="text-gray-600">No active subscription.</div>
        ) : null}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Plans</h2>
        {plans.isLoading && <div className="text-gray-600">Loading plans…</div>}
        {plans.data && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.data.map((p: Plan) => (
              <div key={p.id} className="border rounded p-4 bg-white">
                <div className="font-semibold text-lg">{p.name}</div>
                <div className="text-2xl font-bold mt-1">${p.pricePerMonth.toFixed(2)}<span className="text-sm font-normal">/mo</span></div>
                {p.features && <pre className="text-xs text-gray-600 mt-2 whitespace-pre-wrap">{p.features}</pre>}
                <button 
                  className="mt-3 w-full px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
                  disabled={!schoolId || subscribe.isPending}
                  onClick={() => subscribe.mutate({ planId: p.id })}
                >
                  {subscribe.isPending ? 'Subscribing…' : 'Choose Plan'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}


