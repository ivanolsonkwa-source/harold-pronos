import { createClient } from '@supabase/supabase-js'
import CopyButton from './CopyButton'

export const revalidate = 60 // la page se met à jour au plus tard 60 s après une modification dans l'admin

async function getData() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return { offres: [], reglages: null }
  const sb = createClient(url, key)
  const [o, r] = await Promise.all([
    sb.from('bookmakers').select('*').eq('actif', true).order('ordre'),
    sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
  ])
  return { offres: o.data ?? [], reglages: r.data }
}

export default async function Home() {
  const { offres, reglages } = await getData()
  const titre = reglages?.titre || 'Ton bonus de bienvenue, chez les meilleurs bookmakers'
  return (
    <>
      <header className="hero">
        <div className="wrap">
          <span className="age">18+</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Harold Pronos" width={320} height={277} />
          <h1>{titre}</h1>
          <p>Copie le code, inscris-toi chez le bookmaker et profite de l&apos;offre.</p>
          <a className="btn" href="#offres">Voir les offres</a>
        </div>
      </header>
      <main id="offres">
        <div className="wrap">
          <h2>Les offres du moment</h2>
          <p className="intro">Clique sur « Copier le code », puis colle-le au moment de ton inscription.</p>
          <div className="liste">
            {offres.length === 0 && <p className="vide">Aucune offre pour le moment. Reviens bientôt.</p>}
            {offres.map((o) => (
              <article className="ticket" key={o.id}>
                <div className="t-main">
                  <div className="t-logo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {o.logo_url ? <img src={o.logo_url} alt="" /> : o.nom.charAt(0)}
                  </div>
                  <div><h3>{o.nom}</h3><p>{o.offre}</p></div>
                </div>
                <div className="t-stub">
                  {o.code_promo && <><div className="code">{o.code_promo}</div><CopyButton code={o.code_promo} /></>}
                  <a className="parier" href={o.lien_affiliation} target="_blank" rel="noopener sponsored">Parier</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <footer>
        <div className="wrap">
          {reglages?.email_contact && <p style={{ margin: '0 0 .4rem' }}><a href={`mailto:${reglages.email_contact}`}>{reglages.email_contact}</a></p>}
          <p style={{ margin: 0 }}>Réservé aux 18 ans et plus. Jouer comporte des risques : endettement, dépendance. Liens d&apos;affiliation.</p>
        </div>
      </footer>
    </>
  )
}
