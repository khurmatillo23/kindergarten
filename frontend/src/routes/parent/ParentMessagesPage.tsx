import { useMutation, useQuery } from '@tanstack/react-query'
import { parentService } from '../../api/parent.service'
import { Input } from '../../components/ui/input'
import { Button } from '../../components/ui/button'
import { useState } from 'react'

export default function ParentMessagesPage() {
  const [schoolId, setSchoolId] = useState('')
  const { data, refetch } = useQuery({
    queryKey: ['parent-messages', schoolId],
    queryFn: () => parentService.listMessages({ school_id: schoolId }),
    enabled: !!schoolId,
  })
  const mutation = useMutation({ mutationFn: (text: string) => parentService.sendMessage({ school_id: schoolId, text }), onSuccess: () => refetch() })
  return (
    <div className="space-y-3">
      <div className="flex gap-2"><Input value={schoolId} onChange={e => setSchoolId(e.target.value)} placeholder="School ID" /><Button onClick={() => refetch()} disabled={!schoolId}>Open</Button></div>
      <div className="h-64 overflow-auto border rounded p-3 bg-white">
        {(data ?? []).map((m: any, idx: number) => (<div key={idx} className="py-1 text-sm">{m.text}</div>))}
      </div>
      <MessageComposer onSend={text => mutation.mutate(text)} disabled={!schoolId || mutation.isPending} />
    </div>
  )
}

function MessageComposer({ onSend, disabled }: { onSend: (text: string) => void; disabled?: boolean }) {
  const [text, setText] = useState('')
  return (
    <div className="flex gap-2">
      <Input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message" />
      <Button onClick={() => { onSend(text); setText('') }} disabled={disabled || !text}>Send</Button>
    </div>
  )
}


