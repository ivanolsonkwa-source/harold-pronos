'use client'
import { useState } from 'react'

export default function CopyButton({ code }: { code: string }) {
  const [ok, setOk] = useState(false)

  async function copier() {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const i = document.createElement('input')
      i.value = code
      document.body.appendChild(i)
      i.select()
      try { document.execCommand('copy') } catch {}
      i.remove()
    }
    setOk(true)
    setTimeout(() => setOk(false), 1800)
  }

  return (
    <div className="codebox">
      <span className="code">{code}</span>
      <button type="button" className="copy" data-ok={ok} onClick={copier} aria-label={`Copier le code ${code}`}>
        {ok ? 'Copié ✓' : 'Copier'}
      </button>
      <span className="sr" role="status">{ok ? `Code ${code} copié` : ''}</span>
    </div>
  )
}
