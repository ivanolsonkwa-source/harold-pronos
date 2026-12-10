'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

type B = { id?: string; nom: string; logo_url: string | null; offre: string | null; code_promo: string | null; lien_affiliation: string; ordre: number; actif: boolean }
type S = { titre: string; code_promo_principal: string; email_contact: string; telephone: string; adresse: string }
const vide: B = { nom: '', logo_url: null, offre: '', code_promo: '', lien_affiliation: '', ordre: 0, actif: true }
const sVide: S = { titre: '', code_promo_principal: '', email_contact: '', telephone: '', adresse: '' }

export default function Admin() {
  const [connecte, setConnecte] = useState<boolean | null>(null)
  const [liste, setListe] = useState<B[]>([])
  const [edit, setEdit] = useState<B | null>(null)
  const [reglages, setReglages] = useState<S>(sVide)
  const [msg, setMsg] = useState('')

  const charger = useCallback(async () => {
    const [b, s] = await Promise.all([
      sb.from('bookmakers').select('*').order('ordre'),
      sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ])
    setListe((b.data as B[]) ?? [])
    if (s.data) setReglages({ ...sVide, ...Object.fromEntries(Object.entries(s.data).map(([k, v]) => [k, v ?? ''])) })
  }, [])

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setConnecte(!!data.session))
    const { data } = sb.auth.onAuthStateChange((_e, session) => setConnecte(!!session))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => { if (connecte) charger() }, [connecte, charger])

  const info = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 2500) }

  async function connexion(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const { error } = await sb.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
    if (error) info('Email ou mot de passe incorrect.')
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault()
    if (!edit) return
    const { id, ...champs } = edit
    const r = id ? await sb.from('bookmakers').update(champs).eq('id', id) : await sb.from('bookmakers').insert({ ...champs, ordre: liste.length })
    if (r.error) return info('Erreur : ' + r.error.message)
    setEdit(null); info('Bookmaker enregistré'); charger()
  }

  async function televerser(file: File) {
    const chemin = `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
    const { error } = await sb.storage.from('logos').upload(chemin, file)
    if (error) return info('Envoi impossible : ' + error.message)
    setEdit((x) => x && { ...x, logo_url: sb.storage.from('logos').getPublicUrl(chemin).data.publicUrl })
  }

  async function supprimer(b: B) {
    if (!confirm(`Supprimer ${b.nom} ? Cette action est définitive.`)) return
    const chemin = b.logo_url?.split('/logos/')[1]
    if (chemin) await sb.storage.from('logos').remove([chemin])
    await sb.from('bookmakers').delete().eq('id', b.id!)
    info(`${b.nom} supprimé`); charger()
  }

  async function basculer(b: B) { await sb.from('bookmakers').update({ actif: !b.actif }).eq('id', b.id!); charger() }

  async function deplacer(i: number, d: number) {
    const a = liste[i], c = liste[i + d]
    if (!a || !c) return
    await Promise.all([sb.from('bookmakers').update({ ordre: i + d }).eq('id', a.id!), sb.from('bookmakers').update({ ordre: i }).eq('id', c.id!)])
    charger()
  }

  async function enregistrerReglages(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await sb.from('site_settings').upsert({ id: 1, ...reglages })
    info(error ? 'Erreur : ' + error.message : 'Infos du site enregistrées')
  }

  if (connecte === null) return <div className="admin">Chargement…</div>
  if (!connecte) return (
    <div className="admin">
      <h1>Connexion</h1>
      <form className="box grid" onSubmit={connexion}>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Mot de passe<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="btn" type="submit">Se connecter</button>
        <p className="msg">{msg}</p>
      </form>
    </div>
  )

  return (
    <div className="admin">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>Administration</h1>
        <button className="b2" onClick={() => sb.auth.signOut()}>Se déconnecter</button>
      </div>
      <p className="msg" role="status">{msg}</p>

      <h2>Bookmakers</h2>
      {edit ? (
        <form className="box grid" onSubmit={enregistrer}>
          <label>Nom<input required value={edit.nom} onChange={(e) => setEdit({ ...edit, nom: e.target.value })} /></label>
          <label>Offre affichée<input value={edit.offre ?? ''} onChange={(e) => setEdit({ ...edit, offre: e.target.value })} /></label>
          <label>Code promo<input value={edit.code_promo ?? ''} onChange={(e) => setEdit({ ...edit, code_promo: e.target.value })} /></label>
          <label>Lien d&apos;affiliation<input required type="url" value={edit.lien_affiliation} onChange={(e) => setEdit({ ...edit, lien_affiliation: e.target.value })} /></label>
          <label>Logo<input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && televerser(e.target.files[0])} /></label>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {edit.logo_url && <img className="logo-mini" src={edit.logo_url} alt="" />}
          <div className="row">
            <button className="btn" type="submit">Enregistrer</button>
            <button className="b2" type="button" onClick={() => setEdit(null)}>Annuler</button>
          </div>
        </form>
      ) : (
        <button className="btn" onClick={() => setEdit({ ...vide })}>Ajouter un bookmaker</button>
      )}

      <div style={{ marginTop: '1rem' }}>
        {liste.map((b, i) => (
          <div className="box row" key={b.id} style={{ opacity: b.actif ? 1 : 0.55, justifyContent: 'space-between' }}>
            <div className="row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {b.logo_url && <img className="logo-mini" src={b.logo_url} alt="" />}
              <div><strong>{b.nom}</strong><br /><small>{b.code_promo} {b.actif ? '' : '(masqué)'}</small></div>
            </div>
            <div className="row">
              <button className="b2" aria-label="Monter" onClick={() => deplacer(i, -1)} disabled={i === 0}>↑</button>
              <button className="b2" aria-label="Descendre" onClick={() => deplacer(i, 1)} disabled={i === liste.length - 1}>↓</button>
              <button className="b2" onClick={() => basculer(b)}>{b.actif ? 'Masquer' : 'Afficher'}</button>
              <button className="b2" onClick={() => setEdit(b)}>Modifier</button>
              <button className="b2 danger" onClick={() => supprimer(b)}>Supprimer</button>
            </div>
          </div>
        ))}
        {liste.length === 0 && <p className="vide">Aucun bookmaker. Clique sur « Ajouter un bookmaker ».</p>}
      </div>

      <h2>Infos du site</h2>
      <form className="box grid" onSubmit={enregistrerReglages}>
        <label>Titre de la page<input value={reglages.titre} onChange={(e) => setReglages({ ...reglages, titre: e.target.value })} /></label>
        <label>Code promo principal<input value={reglages.code_promo_principal} onChange={(e) => setReglages({ ...reglages, code_promo_principal: e.target.value })} /></label>
        <label>Email de contact<input type="email" value={reglages.email_contact} onChange={(e) => setReglages({ ...reglages, email_contact: e.target.value })} /></label>
        <label>Téléphone<input value={reglages.telephone} onChange={(e) => setReglages({ ...reglages, telephone: e.target.value })} /></label>
        <label>Adresse<input value={reglages.adresse} onChange={(e) => setReglages({ ...reglages, adresse: e.target.value })} /></label>
        <button className="btn" type="submit">Enregistrer</button>
      </form>
    </div>
  )
}
