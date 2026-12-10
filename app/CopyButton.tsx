'use client'
import { useState } from 'react'

export default function CopyButton({ code }: { code: string }) {
  const [ok, setOk] = useState(false)
  async function copier() {
    try { await navigator.clipboard.writeText(code) } catch {}
    setOk(true)
    setTimeout(() => setOk(false), 1800)
  }
  return <button type="button" className="copy" onClick={copier}>{ok ? 'Code copié' : 'Copier le code'}</button>
}
