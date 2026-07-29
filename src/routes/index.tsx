import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import {
  Anchor,
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Compass,
  CreditCard,
  Heart,
  MapPin,
  Menu,
  MessageCircleHeart,
  Music2,
  PartyPopper,
  Play,
  ShipWheel,
  Sparkles,
  Star,
  Sun,
  Utensils,
  Waves,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'

import {
  addGuestbookMessage,
  confirmAttendance,
  getEventCommunity,
} from '@/server/event.functions'

const EVENT_DATE = new Date(2026, 9, 18, 8, 0, 0)

const schedule = [
  { time: '08:00', title: 'Accueil sur le quai', detail: 'Retrouvailles, hugs & premiers sourires', icon: Heart },
  { time: '08:30', title: 'Petit-déjeuner', detail: 'Douceurs, fruits frais et café face à la mer', icon: Sun },
  { time: '09:30', title: 'Embarquement', detail: 'Cap sur une journée que KYKY n’oubliera jamais', icon: Anchor },
  { time: '10:00', title: 'Musique & cocktails', detail: 'Playlist solaire et créations rosées', icon: Music2 },
  { time: '12:30', title: 'Déjeuner à bord', detail: 'Une table chic, généreuse et iodée', icon: Utensils },
  { time: '14:00', title: 'Baignade & shooting', detail: 'Eau turquoise, photos et éclats de rire', icon: Waves },
  { time: '16:00', title: 'Jeux & défis EVJF', detail: 'Quelques surprises soigneusement préparées', icon: PartyPopper },
  { time: '17:30', title: 'Toast pour KYKY', detail: 'Le moment tendre, les bulles et le coucher de soleil', icon: Sparkles },
]

const gallery = [
  { src: '/images/hero-catamaran.webp', alt: 'Catamaran blanc sur une mer turquoise', className: 'gallery-wide' },
  { src: '/images/champagne-table.webp', alt: 'Table de fête avec champagne rosé et fleurs', className: '' },
  { src: '/images/dress-code.webp', alt: 'Sélection de tenues roses élégantes', className: '' },
  { src: '/images/sunset.webp', alt: 'Catamaran sous un coucher de soleil rose', className: 'gallery-wide' },
]

export const Route = createFileRoute('/')({
  loader: () => getEventCommunity(),
  component: EventPage,
})

type Attendee = { id: number; name: string; createdAt: Date | string | null }
type GuestbookMessage = {
  id: number
  author: string
  message: string
  createdAt: Date | string | null
}

function EventPage() {
  const initialCommunity = Route.useLoaderData()
  const confirmAttendanceFn = useServerFn(confirmAttendance)
  const addMessageFn = useServerFn(addGuestbookMessage)
  const [attendees, setAttendees] = useState<Attendee[]>(initialCommunity.attendees)
  const [messages, setMessages] = useState<GuestbookMessage[]>(initialCommunity.messages)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [rsvpOpen, setRsvpOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [attendanceState, setAttendanceState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [messageState, setMessageState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    const revealElements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.14 },
    )
    revealElements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = rsvpOpen || lightboxIndex !== null ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [rsvpOpen, lightboxIndex])

  async function handleAttendance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAttendanceState('loading')
    setFormError('')
    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const guest = await confirmAttendanceFn({
        data: {
          name: String(formData.get('name') || ''),
          email: String(formData.get('email') || ''),
          paymentMethod: String(formData.get('paymentMethod') || 'Carte bancaire') as
            | 'Carte bancaire'
            | 'PayPal'
            | 'Virement',
        },
      })
      setAttendees((current) => [
        { id: guest.id, name: guest.name, createdAt: new Date().toISOString() },
        ...current.filter((item) => item.id !== guest.id),
      ])
      setAttendanceState('success')
      form.reset()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Une petite vague a interrompu la confirmation. Réessaie.')
      setAttendanceState('error')
    }
  }

  async function handleMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessageState('loading')
    setFormError('')
    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const entry = await addMessageFn({
        data: {
          author: String(formData.get('author') || ''),
          message: String(formData.get('message') || ''),
        },
      })
      setMessages((current) => [entry, ...current].slice(0, 12))
      setMessageState('success')
      form.reset()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Le message n’a pas pu être envoyé. Réessaie.')
      setMessageState('error')
    }
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Retour en haut">
          <span>KYKY</span>
          <small>18 · 10 · 26</small>
        </a>
        <nav className={mobileMenuOpen ? 'nav-links is-open' : 'nav-links'} aria-label="Navigation principale">
          <a href="#programme" onClick={() => setMobileMenuOpen(false)}>Le programme</a>
          <a href="#dress-code" onClick={() => setMobileMenuOpen(false)}>Dress code</a>
          <a href="#infos" onClick={() => setMobileMenuOpen(false)}>Infos</a>
          <a href="#livre-or" onClick={() => setMobileMenuOpen(false)}>Livre d’or</a>
        </nav>
        <button className="header-cta" onClick={() => setRsvpOpen(true)}>Je participe</button>
        <button
          className="menu-button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label="Ouvrir le menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <section className="hero" id="top">
        <div className="hero-image" aria-hidden="true" />
        <div className="hero-wash" />
        <div className="hero-orbit hero-orbit-one" />
        <div className="hero-orbit hero-orbit-two" />
        <div className="hero-content">
          <p className="eyebrow hero-kicker"><Sparkles size={15} /> EVJF KYKY · ÉDITION 2026</p>
          <h1>
            <span>All aboard</span>
            <em>for love</em>
          </h1>
          <p className="hero-intro">
            Une journée suspendue entre ciel et mer,<br />pour célébrer notre future mariée.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#countdown">Découvrir l’événement <ArrowDown size={18} /></a>
            <button className="button button-ghost" onClick={() => setRsvpOpen(true)}>Confirmer ma présence</button>
          </div>
        </div>
        <div className="hero-date-card">
          <CalendarDays size={24} />
          <div><span>Dimanche</span><strong>18 octobre 2026</strong></div>
          <div className="date-card-time"><Clock3 size={18} /> 08:00</div>
        </div>
        <div className="scroll-note"><span>Faire défiler</span><i /></div>
      </section>

      <section className="countdown-section" id="countdown">
        <div className="shell countdown-shell" data-reveal>
          <div>
            <p className="eyebrow">Le grand départ</p>
            <h2>La plus belle des aventures<br /><em>se rapproche.</em></h2>
          </div>
          <Countdown />
        </div>
      </section>

      <section className="welcome-section">
        <div className="shell welcome-grid">
          <div className="welcome-copy" data-reveal>
            <p className="eyebrow">Bienvenue à bord</p>
            <h2>Plus qu’un EVJF,<br /><em>une véritable expérience.</em></h2>
            <p>
              Le grand jour approche. Une journée d’exception nous attend pour célébrer KYKY :
              une croisière en catamaran, des éclats de rire, des surprises et des souvenirs
              qui resteront gravés à jamais.
            </p>
            <div className="signature">Pour elle, avec tout notre amour <Heart size={18} fill="currentColor" /></div>
          </div>
          <div className="welcome-visual" data-reveal>
            <img src="/images/champagne-table.webp" alt="Champagne rosé et fleurs à bord" />
            <div className="floating-note"><Star size={18} fill="currentColor" /><span>Une journée<br /><strong>entre filles</strong></span></div>
            <div className="sun-stamp">18<br /><span>OCT.</span></div>
          </div>
        </div>
      </section>

      <section className="program-section" id="programme">
        <div className="shell">
          <div className="section-heading centered" data-reveal>
            <p className="eyebrow light">Le programme</p>
            <h2>Une journée pensée<br /><em>dans les moindres détails</em></h2>
          </div>
          <div className="schedule" data-reveal>
            {schedule.map((item, index) => {
              const Icon = item.icon
              return (
                <article className="schedule-item" key={item.time} style={{ '--delay': `${index * 45}ms` } as CSSProperties}>
                  <span className="schedule-time">{item.time}</span>
                  <span className="schedule-icon"><Icon size={21} /></span>
                  <div><h3>{item.title}</h3><p>{item.detail}</p></div>
                  <span className="schedule-number">0{index + 1}</span>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="dress-section" id="dress-code">
        <div className="shell dress-grid">
          <div className="dress-image" data-reveal>
            <img src="/images/dress-code.webp" alt="Inspirations de tenues roses" />
            <span className="dress-label">Pink mood only</span>
          </div>
          <div className="dress-copy" data-reveal>
            <p className="eyebrow">Dress code</p>
            <h2>La vie en <em>rose.</em></h2>
            <div className="pink-rule"><span /><span /><span /><span /></div>
            <p>
              Rose obligatoire — poudré, bonbon, fuchsia ou framboise. Choisis la nuance
              qui te ressemble et une tenue dans laquelle tu te sens fabuleuse.
            </p>
            <ul className="style-notes">
              <li><Check size={16} /> Chic, solaire et confortable</li>
              <li><Check size={16} /> Maillot de bain à glisser dans le sac</li>
              <li><Check size={16} /> Détails dorés et lunettes de soleil bienvenus</li>
            </ul>
            <button className="text-link" onClick={() => setLightboxIndex(2)}>Voir l’inspiration <ArrowRight size={17} /></button>
          </div>
        </div>
      </section>

      <section className="info-section" id="infos">
        <div className="shell info-grid">
          <div className="info-card main-info" data-reveal>
            <p className="eyebrow">Le rendez-vous</p>
            <h2>Prêtes à lever l’ancre ?</h2>
            <div className="meeting-line">
              <span><MapPin /></span>
              <div><small>Lieu de rendez-vous</small><strong>Marina — adresse à compléter</strong></div>
            </div>
            <div className="meeting-line">
              <span><Clock3 /></span>
              <div><small>Heure d’arrivée</small><strong>8 h 00 précises</strong></div>
            </div>
            <a
              className="button button-dark"
              href="https://www.google.com/maps/search/?api=1&query=Marina"
              target="_blank"
              rel="noreferrer"
            >Ouvrir l’itinéraire <Compass size={18} /></a>
          </div>
          <div className="info-card contribution-card" data-reveal>
            <div className="contribution-top"><CreditCard /><span>Participation</span></div>
            <p className="price">XX <sup>€</sup></p>
            <p>À régler avant le <strong>XX / XX / 2026</strong></p>
            <div className="payment-pills"><span>Carte</span><span>PayPal</span><span>Virement</span></div>
            <button className="button button-primary full" onClick={() => setRsvpOpen(true)}>Je participe <ArrowRight size={18} /></button>
          </div>
        </div>
      </section>

      <section className="guests-section">
        <div className="shell">
          <div className="section-heading split" data-reveal>
            <div><p className="eyebrow">L’équipage</p><h2>Les filles qui seront<br /><em>de l’aventure</em></h2></div>
            <p>{attendees.length > 0 ? `${attendees.length} présence${attendees.length > 1 ? 's' : ''} confirmée${attendees.length > 1 ? 's' : ''}` : 'La liste commence avec toi…'}</p>
          </div>
          <div className="attendee-row" data-reveal>
            {attendees.length ? attendees.slice(0, 10).map((guest, index) => (
              <div className="attendee" key={guest.id}>
                <div className={`avatar avatar-${(index % 5) + 1}`}>{getInitials(guest.name)}</div>
                <strong>{guest.name}</strong>
                <span><Check size={12} /> Confirmée</span>
              </div>
            )) : (
              <button className="empty-attendee" onClick={() => setRsvpOpen(true)}>
                <span>+</span><strong>Rejoins l’équipage</strong><small>Confirme ta présence</small>
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="gallery-section" id="galerie">
        <div className="shell">
          <div className="section-heading centered" data-reveal>
            <p className="eyebrow">L’ambiance</p>
            <h2>Un avant-goût<br /><em>de notre parenthèse</em></h2>
          </div>
          <div className="gallery-grid" data-reveal>
            {gallery.map((image, index) => (
              <button className={`gallery-item ${image.className}`} key={image.src} onClick={() => setLightboxIndex(index)}>
                <img src={image.src} alt={image.alt} />
                <span><Sparkles size={16} /> Voir l’image</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="guestbook-section" id="livre-or">
        <div className="shell guestbook-grid">
          <div className="guestbook-copy" data-reveal>
            <p className="eyebrow light">Livre d’or</p>
            <h2>Quelques mots<br /><em>rien que pour KYKY</em></h2>
            <p>Dépose ici un souvenir, un vœu ou un mot doux. Tous les messages lui seront offerts après cette journée magique.</p>
            <MessageCircleHeart size={56} strokeWidth={1.2} />
          </div>
          <div className="guestbook-card" data-reveal>
            {messageState === 'success' ? (
              <div className="success-state">
                <span><Heart fill="currentColor" /></span>
                <h3>Ton mot est à bord !</h3>
                <p>Merci, il rejoindra le cadeau souvenir de KYKY.</p>
                <button className="text-link" onClick={() => setMessageState('idle')}>Écrire un autre mot</button>
              </div>
            ) : (
              <form onSubmit={handleMessage}>
                <label>Ton prénom<input name="author" placeholder="Ex. Marie" minLength={2} maxLength={60} required /></label>
                <label>Ton message<textarea name="message" placeholder="Ma Kyky, je te souhaite…" minLength={8} maxLength={600} required /></label>
                {messageState === 'error' && <p className="form-error">{formError}</p>}
                <button className="button button-primary full" disabled={messageState === 'loading'}>
                  {messageState === 'loading' ? 'Envoi en cours…' : 'Laisser mon message'} <Heart size={17} />
                </button>
              </form>
            )}
          </div>
        </div>
        {messages.length > 0 && (
          <div className="message-marquee" aria-label="Messages récents">
            <div>
              {[...messages, ...messages].map((message, index) => (
                <blockquote key={`${message.id}-${index}`}><p>“{message.message}”</p><cite>— {message.author}</cite></blockquote>
              ))}
            </div>
          </div>
        )}
      </section>

      <SurpriseSection messages={messages} />

      <footer>
        <div className="shell footer-inner">
          <div className="footer-mark"><span>KYKY</span><small>All aboard for love</small></div>
          <p>Dimanche 18 octobre 2026 · 08:00</p>
          <a href="#top">Retour en haut <ArrowRight size={15} /></a>
        </div>
      </footer>

      {rsvpOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setRsvpOpen(false)}>
          <section className="rsvp-modal" role="dialog" aria-modal="true" aria-labelledby="rsvp-title">
            <button className="modal-close" onClick={() => setRsvpOpen(false)} aria-label="Fermer"><X /></button>
            {attendanceState === 'success' ? (
              <div className="success-state rsvp-success">
                <span><ShipWheel /></span><p className="eyebrow">Bienvenue à bord</p><h2>Ta place est réservée !</h2>
                <p>Nous avons bien enregistré ta présence. Prépare ta plus belle tenue rose.</p>
                <button className="button button-dark" onClick={() => setRsvpOpen(false)}>À très vite <Heart size={17} /></button>
              </div>
            ) : (
              <>
                <p className="eyebrow">Confirmation</p>
                <h2 id="rsvp-title">Je rejoins<br /><em>l’équipage</em></h2>
                <p className="modal-intro">Confirme ta présence et indique ton moyen de paiement préféré.</p>
                <form onSubmit={handleAttendance}>
                  <label>Prénom<input name="name" placeholder="Ton prénom" minLength={2} maxLength={60} required /></label>
                  <label>E-mail<input name="email" type="email" placeholder="toi@exemple.fr" required /></label>
                  <fieldset>
                    <legend>Moyen de paiement</legend>
                    <div className="payment-options">
                      {['Carte bancaire', 'PayPal', 'Virement'].map((method, index) => (
                        <label key={method}><input type="radio" name="paymentMethod" value={method} defaultChecked={index === 0} /><span>{method}</span></label>
                      ))}
                    </div>
                  </fieldset>
                  {attendanceState === 'error' && <p className="form-error">{formError}</p>}
                  <button className="button button-primary full" disabled={attendanceState === 'loading'}>
                    {attendanceState === 'loading' ? 'Confirmation…' : 'Confirmer ma présence'} <ArrowRight size={18} />
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {lightboxIndex !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Galerie photos">
          <button className="lightbox-close" onClick={() => setLightboxIndex(null)} aria-label="Fermer"><X /></button>
          <button className="lightbox-arrow left" onClick={() => setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length)} aria-label="Image précédente"><ChevronLeft /></button>
          <img src={gallery[lightboxIndex].src} alt={gallery[lightboxIndex].alt} />
          <button className="lightbox-arrow right" onClick={() => setLightboxIndex((lightboxIndex + 1) % gallery.length)} aria-label="Image suivante"><ChevronRight /></button>
          <span className="lightbox-count">0{lightboxIndex + 1} / 0{gallery.length}</span>
        </div>
      )}
    </main>
  )
}

function Countdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const values = useMemo(() => {
    const distance = Math.max(0, EVENT_DATE.getTime() - now)
    return [
      { label: 'Jours', value: Math.floor(distance / 86_400_000) },
      { label: 'Heures', value: Math.floor((distance / 3_600_000) % 24) },
      { label: 'Minutes', value: Math.floor((distance / 60_000) % 60) },
      { label: 'Secondes', value: Math.floor((distance / 1_000) % 60) },
    ]
  }, [now])

  return (
    <div className="countdown" aria-label="Compte à rebours avant le départ">
      {values.map((item) => <div key={item.label}><strong suppressHydrationWarning>{String(item.value).padStart(2, '0')}</strong><span>{item.label}</span></div>)}
    </div>
  )
}

function SurpriseSection({ messages }: { messages: GuestbookMessage[] }) {
  const [unlocked, setUnlocked] = useState(false)
  useEffect(() => setUnlocked(Date.now() >= EVENT_DATE.getTime()), [])

  return (
    <section className={`surprise-section ${unlocked ? 'unlocked' : ''}`}>
      <div className="shell surprise-inner" data-reveal>
        <span className="surprise-icon">{unlocked ? <PartyPopper /> : <Sparkles />}</span>
        <p className="eyebrow">Une dernière surprise</p>
        <h2>{unlocked ? 'La surprise est dévoilée !' : 'Rendez-vous le 18 octobre…'}</h2>
        <p>{unlocked ? 'Les vidéos et mots secrets de l’équipage t’attendent ici.' : 'Cette section se déverrouillera automatiquement le grand jour.'}</p>
        {unlocked ? (
          <div className="surprise-content">
            <div className="surprise-video"><Play fill="currentColor" /><span>Vidéo de félicitations</span><small>Ajoute le film souvenir avant le grand jour</small></div>
            <div className="surprise-messages">
              {messages.slice(0, 3).map((message) => <blockquote key={message.id}>“{message.message}” <cite>— {message.author}</cite></blockquote>)}
            </div>
          </div>
        ) : <span className="locked-pill">Contenu secret · encore un peu de patience</span>}
      </div>
    </section>
  )
}

function getInitials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}
