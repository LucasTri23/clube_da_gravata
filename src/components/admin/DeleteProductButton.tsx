'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2 } from 'lucide-react'

interface Props {
  id: string
  name: string
}

export default function DeleteProductButton({ id, name }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleDelete() {
    if (!confirm(`Excluir "${name}"? Esta ação não pode ser desfeita.`)) return
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Não foi possível excluir. Tente novamente.')
      router.refresh()
    } catch {
      setError('Não foi possível excluir. Tente novamente.')
    } finally { setLoading(false) }
  }

  return (
    <div className="flex flex-col items-end gap-1"><button
      onClick={handleDelete}
      disabled={loading}
      aria-label={`Excluir ${name}`}
      title={`Excluir ${name}`}
      className="p-2 text-[#6b7280] hover:text-red-400 transition-colors disabled:opacity-50"
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
    </button>{error && <span role="alert" className="max-w-48 text-xs text-red-400">{error}</span>}</div>
  )
}
