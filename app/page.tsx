import { createClient } from '@supabase/supabase-js'
import CopyButton from './CopyButton'

export const revalidate = 60 // la page se met à jour au plus tard 60 s après une modification dans l'admin

type Offre = { id: string; nom: string; logo_url: string | null; offre: string | null; code_promo: string | null; lien_affiliation: string }
type Reglages = { titre: string | null; code_promo_principal: string | null; email_contact: string | null; telephone: string | null; adresse: string | null }

async function getData(): Promise<{ offres: Offre[]; reglages: Reglages | null }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return { offres: [], reglages: null }
  const sb = createClient(url, key)
  const [o, r] = await Promise.all([
    sb.from('bookmakers').select('*').eq('actif', true).order('ordre'),
    sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
  ])
  return { offres: (o.data as Offre[]) ?? [], reglages: (r.data as Reglages) ?? null }
}

export default async function Home() {
  const { offres, reglages } = await getData()
  const titre = reglages?.titre || 'Ton bonus de bienvenue, chez les meilleurs bookmakers'
  const principal = reglages?.code_promo_principal

  return (
    <>
      <header className="top">
        <div className="wrap">
          <a className="brand" href="#" aria-label="Harold Pronos, accueil">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-sm.webp" alt="" width={40} height={40} />
            <span>Harold <b>Pronos</b></span>
          </a>
          <div className="top-right">
            <a className="lien" href="#offres">Offres</a>
            <span className="age" title="Réservé aux 18 ans et plus">18+</span>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-logo" src="/logo.webp" alt="Harold Pronos" width={300} height={260} fetchPriority="high" />
          <div>
            <span className="eyebrow">Offres de bienvenue</span>
            <h1>{titre}</h1>
            <p className="lead">Choisis ton bookmaker, copie le code promo et profite de ton bonus à l&apos;inscription.</p>
            <div className="hero-cta">
              <a className="btn" href="#offres">Voir les offres ↓</a>
            </div>
            <ul className="chips">
              {offres.length > 0 && <li>{offres.length} offre{offres.length > 1 ? 's' : ''} disponible{offres.length > 1 ? 's' : ''}</li>}
              <li>Code promo à copier en un clic</li>
              {principal && <li>Code : <strong>&nbsp;{principal}</strong></li>}
            </ul>
          </div>
        </div>
      </section>

      <main id="offres">
        <div className="wrap">
          <div className="sec-head">
            <h2>Les offres du moment</h2>
            <p>Copie le code, puis colle-le au moment de ton inscription.</p>
          </div>

          {offres.length === 0 ? (
            <p className="vide">Aucune offre pour le moment. Reviens bientôt.</p>
          ) : (
            <ol className="liste">
              {offres.map((o, i) => (
                <li className="offer" key={o.id}>
                  <div className="o-top">
                    <span className="o-rank" aria-hidden="true">{i + 1}</span>
                    <div className="o-logo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {o.logo_url ? <img src={o.logo_url} alt="" loading="lazy" /> : o.nom.charAt(0)}
                    </div>
                    <h3>{o.nom}</h3>
                  </div>
                  <div>
                    <span className="o-label">Offre de bienvenue</span>
                    <p className="o-text">{o.offre || 'Voir les conditions chez le bookmaker'}</p>
                  </div>
                  <div className="o-action">
                    {o.code_promo && <CopyButton code={o.code_promo} />}
                    <a className="go" href={o.lien_affiliation} target="_blank" rel="noopener sponsored nofollow">
                      Obtenir l&apos;offre <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <p className="note">Offres soumises à conditions : consulte les conditions détaillées sur le site de chaque opérateur avant de t&apos;inscrire.</p>
        </div>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div>
            <div className="brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-sm.webp" alt="" width={40} height={40} loading="lazy" />
              <span>Harold <b>Pronos</b></span>
            </div>
            <p>Les offres de bienvenue des bookmakers partenaires, réunies au même endroit.</p>
          </div>
          {(reglages?.email_contact || reglages?.telephone || reglages?.adresse) && (
            <div>
              <h4>Contact</h4>
              {reglages?.email_contact && <p><a href={`mailto:${reglages.email_contact}`}>{reglages.email_contact}</a></p>}
              {reglages?.telephone && <p>{reglages.telephone}</p>}
              {reglages?.adresse && <p>{reglages.adresse}</p>}
            </div>
          )}
          <div className="legal">
            <p><strong>Réservé aux 18 ans et plus.</strong> Jouer comporte des risques : endettement, isolement, dépendance. Joue avec modération.</p>
            <p>Ce site contient des liens d&apos;affiliation : nous pouvons être rémunérés si tu t&apos;inscris via nos liens, sans surcoût pour toi.</p>
            <p>© {new Date().getFullYear()} Harold Pronos</p>
          </div>
        </div>
      </footer>
    </>
  )
}
