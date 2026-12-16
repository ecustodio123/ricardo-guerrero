import { useEffect, useRef, useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiLinkedin, FiMail, FiMenu, FiX } from 'react-icons/fi'
import {
  LuBookOpen,
  LuFileSearch,
  LuFileText,
  LuLandmark,
  LuPersonStanding,
  LuShieldCheck,
  LuUsers,
} from 'react-icons/lu'
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import monogramIvory from './assets/brand/rgc-monogram-ivory.svg?no-inline'
import monogramNavy from './assets/brand/rgc-monogram-navy.svg?no-inline'
import portrait from './assets/profile-ricardo.jpeg'
import reflections from 'virtual:published-reflections'
import { publications, reflectionsIntro, selectedPublications } from './content/editorial.js'
import { email, instagram, legalFocus, linkedin, name, poetryEmail, whatsapp, workThemes } from './content/profile.js'
import { metaAttribute, pageSeo, structuredData } from './content/seo.js'
import { fetchPublishedPublications } from './content/supabase-publications.js'
import { ReflectionArticle, ReflectionsArchive } from './Reflections.jsx'
import './App.css'

const navigation = [
  ['/', 'Inicio'],
  ['/sobre-mi', 'Sobre mí'],
  ['/derecho', 'Especialización'],
  ['/publicaciones', 'Publicaciones'],
  ['/reflexiones', 'Reflexiones'],
  ['/poesia', 'Literatura'],
]

const workThemeIcons = {
  Derecho: LuFileText,
  'Gestión pública': LuLandmark,
  Ciudadanía: LuUsers,
  Inclusión: LuPersonStanding,
}

const legalFocusIcons = {
  'Accesibilidad y discapacidad': LuPersonStanding,
  'Transparencia pública': LuFileSearch,
  'Protección de datos': LuShieldCheck,
  'Derechos fundamentales': LuBookOpen,
}

const literatureIntro =
  'Un espacio para la poesía y la escritura literaria, donde la palabra da forma a la memoria, los afectos y la experiencia cotidiana.'

const literaryInstagram = 'https://www.instagram.com/desde.latencia/'

const dateFormatter = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' })

function BrandLogo({ monogram, onClick }) {
  return (
    <Link className="brand" to="/" aria-label={`${name}, inicio`} onClick={onClick}>
      <img src={monogram} alt="" width="720" height="490" />
      <span>{name}</span>
    </Link>
  )
}

function Header({ pathname }) {
  const [expanded, setExpanded] = useState(false)
  const menuButton = useRef(null)

  function closeMenu(event) {
    if (expanded && event.currentTarget.getAttribute('aria-current') === 'page') {
      menuButton.current.focus()
    }
    setExpanded(false)
  }

  function closeWithEscape(event) {
    if (expanded && event.key === 'Escape') {
      setExpanded(false)
      menuButton.current.focus()
    }
  }

  return (
    <header className="site-header" onKeyDown={closeWithEscape}>
      <div className="shell header-shell">
        <BrandLogo monogram={monogramNavy} onClick={() => setExpanded(false)} />
        <button
          className="menu-toggle"
          type="button"
          ref={menuButton}
          aria-controls="main-navigation"
          aria-expanded={expanded}
          aria-label={expanded ? 'Cerrar menú' : 'Menú'}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          {expanded ? 'Cerrar' : 'Menú'}
        </button>
        <nav
          className={expanded ? 'site-nav is-open' : 'site-nav'}
          id="main-navigation"
          aria-label="Navegación principal"
        >
          {navigation.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              aria-current={pathname === to ? 'page' : 'location'}
              onClick={closeMenu}
            >
              {label}
            </NavLink>
          ))}
          <NavLink className="button primary-action talk-button" to="/contacto" onClick={closeMenu}>
            Hablemos
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer dark">
      <div className="shell footer-shell">
        <div>
          <BrandLogo monogram={monogramIvory} />
          <p>Derecho, pensamiento y ciudadanía.</p>
        </div>
        <div className="footer-links">
          <nav aria-label="Navegación del pie de página">
            {navigation.slice(1).map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
            <Link to="/contacto">Contacto</Link>
          </nav>
          <LinkedInLink />
        </div>
        <div className="footer-note">
          <p>
            Las opiniones expresadas en este sitio son a título personal y no representan la
            posición de las instituciones con las que mantengo o he mantenido vínculo profesional.
          </p>
        </div>
      </div>
    </footer>
  )
}

function Layout({ children }) {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const main = useRef(null)

  useEffect(() => {
    const heading = main.current.querySelector('h1')
    const seo = pageSeo(pathname, reflections)
    document.title = seo.title
    const noindex = import.meta.env.DEV || document.documentElement.hasAttribute('data-noindex') || !seo.indexable
    for (const element of document.head.querySelectorAll('[data-page-seo]')) element.remove()
    for (const [key, value] of Object.entries({ ...seo.tags, robots: noindex ? 'noindex,follow' : 'index,follow' })) {
      const meta = document.createElement('meta')
      meta.setAttribute('data-page-seo', '')
      meta.setAttribute(metaAttribute(key), key)
      meta.content = value
      document.head.append(meta)
    }
    if (seo.canonical) {
      const canonical = document.createElement('link')
      canonical.setAttribute('data-page-seo', '')
      canonical.rel = 'canonical'
      canonical.href = seo.canonical
      document.head.append(canonical)
    }
    const schema = structuredData(pathname, seo, portrait)
    if (schema) {
      const jsonLd = document.createElement('script')
      jsonLd.setAttribute('data-page-seo', '')
      jsonLd.type = 'application/ld+json'
      jsonLd.textContent = JSON.stringify(schema)
      document.head.append(jsonLd)
    }

    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      heading.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#contenido">Ir al contenido</a>
      <Header key={pathname} pathname={pathname} />
      <main id="contenido" aria-labelledby="titulo-pagina" ref={main} tabIndex={-1}>{children}</main>
      <Footer />
    </>
  )
}

function ActionLink({ to, children, label }) {
  return (
    <Link className="text-action" to={to} aria-label={label}>
      {children} <FiArrowRight aria-hidden="true" />
    </Link>
  )
}

function LiteraryInstagramLink({ children, className }) {
  return (
    <a
      className={className}
      href={literaryInstagram}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${children} (se abre en una pestaña nueva)`}
    >
      {children}
    </a>
  )
}

function LinkedInLink() {
  return (
    <a
      className="text-action linkedin-link"
      href={linkedin}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Perfil de ${name} en LinkedIn (se abre en una pestaña nueva)`}
    >
      <FiLinkedin aria-hidden="true" focusable="false" /> LinkedIn
    </a>
  )
}

function PageHeading({ title, children, className = '' }) {
  return (
    <header className={`shell page-heading ${className}`.trim()}>
      <h1 id="titulo-pagina" tabIndex={-1}>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  )
}

function Portrait({ priority = false }) {
  return (
    <figure className="portrait">
      <img
        src={portrait}
        alt={`Retrato de ${name}`}
        width="1116"
        height="1101"
        fetchPriority={priority ? 'high' : undefined}
      />
    </figure>
  )
}

function TopicList({ topics, icons }) {
  return (
    <ul className="topic-cards" role="list">
      {topics.map(({ title, text }) => {
        const Icon = icons?.[title]

        return (
          <li key={title}>
            {Icon && <Icon aria-hidden="true" focusable="false" />}
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        )
      })}
    </ul>
  )
}

function TopicCardSection({ id, title, topics, icons, children }) {
  return (
    <section className="shell section section-divider topic-card-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <TopicList topics={topics} icons={icons} />
      {children}
    </section>
  )
}

function PublicationMeta({ publication }) {
  if (!publication.category && !publication.medium && !publication.date) return null

  return (
    <div className="publication-meta">
      {publication.category && <span className="tag">{publication.category}</span>}
      {publication.medium && <span>{publication.medium}</span>}
      {publication.date && (
        <time dateTime={publication.date}>{dateFormatter.format(new Date(publication.date))}</time>
      )}
    </div>
  )
}

function PublicationSourceLink({ publication, className = 'text-action' }) {
  return (
    <a
      className={className}
      href={publication.sourceHref}
      aria-label={`Leer original de ${publication.title} en ${publication.medium}`}
    >
      Leer original <FiArrowUpRight aria-hidden="true" />
    </a>
  )
}

function PublicationCard({ publication, base = '/publicaciones', Heading = 'h3' }) {
  return (
    <article className="publication-card">
      <PublicationMeta publication={publication} />
      <Heading>{publication.title}</Heading>
      {publication.subtitle && <p className="publication-subtitle">{publication.subtitle}</p>}
      {publication.summary && <p>{publication.summary}</p>}
      {publication.sourceHref ? (
        <PublicationSourceLink publication={publication} />
      ) : publication.body?.length > 0 && (
        <ActionLink to={`${base}/${publication.slug}`} label={`Leer texto de ${publication.title}`}>
          Leer texto
        </ActionLink>
      )}
    </article>
  )
}

function PublicationList({ entries, base, Heading }) {
  return (
    <div className="publication-list">
      {entries.map((publication) => (
        <PublicationCard
          key={publication.slug}
          publication={publication}
          base={base}
          Heading={Heading}
        />
      ))}
    </div>
  )
}

function ContactBlock({ action = 'Hablemos' }) {
  return (
    <section className="contact-band dark">
      <div className="shell section split-section">
        <div>
          <h2>Sigamos la conversación</h2>
          <p>Para consultas, publicaciones, entrevistas y actividades culturales.</p>
        </div>
        <Link className="button light-action" to="/contacto">{action} <FiArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
  )
}

function HomePage() {
  return (
    <>
      <section className="shell home-hero">
        <div className="hero-copy">
          <h1 id="titulo-pagina" tabIndex={-1}>Ricardo Guerrero<br className="hero-break" /> Custodio</h1>
          <p className="hero-descriptor">Derecho, pensamiento y ciudadanía.</p>
          <p className="hero-intro">
            Soy abogado por la Pontificia Universidad Católica del Perú y actualmente curso la
            Maestría en Derecho Administrativo en esa misma universidad. Aquí comparto mi
            trayectoria, publicaciones y reflexiones sobre derecho, gestión pública, ciudadanía
            e inclusión, con un lugar para la literatura.
          </p>
          <div className="actions">
            <Link className="button primary-action" to="/publicaciones">
              Explorar publicaciones <FiArrowRight aria-hidden="true" />
            </Link>
            <Link className="button secondary-action" to="/sobre-mi">Sobre mí</Link>
          </div>
        </div>
        <Portrait priority />
      </section>

      <section className="shell section split-section section-divider">
        <h2>Trayectoria y escritura</h2>
        <div className="measure">
          <p>
            Cursé estudios de posgrado en Derecho Constitucional y Derechos Humanos. En mi trabajo
            sobre accesibilidad y en mis publicaciones examino de qué manera las decisiones públicas
            afectan el ejercicio de los derechos.
          </p>
          <ActionLink to="/sobre-mi">Conocer mi trayectoria</ActionLink>
        </div>
      </section>

      <TopicCardSection
        id="home-work-topics-title"
        title="Ámbitos de trabajo y pensamiento"
        topics={workThemes}
        icons={workThemeIcons}
      >
        <ActionLink to="/derecho">Ver especialización</ActionLink>
      </TopicCardSection>

      <section className="shell section">
        <div className="section-heading">
          <h2>Publicaciones seleccionadas</h2>
          <ActionLink to="/publicaciones">Ver publicaciones</ActionLink>
        </div>
        <PublicationList entries={selectedPublications} />
      </section>

      <section className="shell section section-divider editorial-pair">
        <div>
          <h2>Reflexiones</h2>
          <p>{reflectionsIntro}</p>
          <ActionLink to="/reflexiones">Explorar reflexiones</ActionLink>
        </div>
        <div>
          <h2>La palabra también como literatura</h2>
          <p>{literatureIntro}</p>
          <ActionLink to="/poesia">Explorar literatura</ActionLink>
        </div>
      </section>

      <ContactBlock />
    </>
  )
}

function AboutPage() {
  return (
    <>
      <PageHeading title="Sobre mí" className="about-heading">
        Soy abogado y trabajo en derecho administrativo y gestión pública. Me interesa cómo las
        decisiones del Estado afectan la vida cotidiana y qué puede hacer una institución para
        eliminar las barreras que impiden ejercer un derecho.
      </PageHeading>
      <div className="shell section section-divider about-profile">
        <Portrait />
        <div className="prose about-profile-copy">
          <h2>Experiencia en el sector público</h2>
          <p>
            Entre 2012 y 2018 trabajé en la Contraloría General de la República. Actualmente formo
            parte de la Oficina General de Asuntos Legales del Ministerio de Relaciones Exteriores.
          </p>
          <p>
            También he participado en proyectos de accesibilidad y autonomía para personas con discapacidad, así
            como en iniciativas de ajustes razonables para la inclusión laboral.
          </p>
          <h2>Formación y publicaciones</h2>
          <p>
            Soy abogado por la Pontificia Universidad Católica del Perú, donde actualmente curso la Maestría en Derecho Administrativo. También cursé estudios de posgrado en Derecho Constitucional y Derechos Humanos en la Universidad Nacional Mayor de San Marcos.
          </p>
          <p>
            En 2020 publiqué con Mariela Noles Cotito La discapacidad en emergencia, un estudio sobre cómo las medidas adoptadas por el Estado peruano durante la pandemia afectaron a las personas con discapacidad física severa. También he escrito sobre las barreras que enfrentan las personas con discapacidad para participar en las elecciones y en la vida pública.
          </p>
        </div>
      </div>
      <section className="shell section section-divider split-section">
        <h2>Escritura y literatura</h2>
        <div className="measure">
          <p>
            También escribo poesía. En{' '}
            <LiteraryInstagramLink className="literary-instagram-inline">@desde.latencia</LiteraryInstagramLink>{' '}
            comparto poemas sobre la memoria, los afectos y lo que guardamos en las cosas de todos los días.
          </p>
          <div className="actions">
            <ActionLink to="/publicaciones">Ver publicaciones</ActionLink>
            <ActionLink to="/poesia">Explorar literatura</ActionLink>
          </div>
        </div>
      </section>
      <ContactBlock />
    </>
  )
}

function LawPage() {
  return (
    <>
      <PageHeading title="Especialización">
        Derecho administrativo, gestión pública y el ejercicio de los derechos en la vida cotidiana.
      </PageHeading>
      <section className="shell section section-divider split-section">
        <h2>Ámbito profesional</h2>
        <p className="measure">
          Mi enfoque profesional comprende el derecho administrativo y la gestión pública. Mi
          experiencia incluye proyectos orientados a la accesibilidad del entorno físico y a la
          implementación de ajustes razonables para la inclusión laboral.
        </p>
      </section>
      <TopicCardSection
        id="legal-focus-title"
        title="Temas de interés"
        topics={legalFocus}
        icons={legalFocusIcons}
      />
      <section className="shell section">
        <div className="section-heading">
          <h2>Lecturas relacionadas</h2>
          <ActionLink to="/publicaciones">Ver publicaciones</ActionLink>
        </div>
        <PublicationList entries={selectedPublications.slice(0, 2)} />
      </section>
      <ContactBlock action="Consultar o colaborar" />
    </>
  )
}

const excludedArchiveCategories = ['Poesía', 'Reflexiones']
const archivePublications = publications.filter(({ category }) => !excludedArchiveCategories.includes(category)).sort((first, second) => {
  const academicFirst = Number(second.category === 'Publicación académica') -
    Number(first.category === 'Publicación académica')

  return academicFirst || second.date.localeCompare(first.date)
})

function mergeArchive(remoteEntries) {
  const merged = new Map(archivePublications.map((entry) => [entry.slug, entry]))
  for (const entry of remoteEntries) {
    if (!merged.has(entry.slug)) merged.set(entry.slug, entry)
  }
  return [...merged.values()]
}

const archiveQuery = { excludedCategories: excludedArchiveCategories }
const reflectionsQuery = { category: 'Reflexiones', publicationType: 'document' }
const poetryQuery = { category: 'Poesía', publicationType: 'document' }

function usePublicationCatalog(query, initialEntries) {
  const [catalog, setCatalog] = useState({ status: 'pending', entries: initialEntries ?? [] })

  useEffect(() => {
    const controller = new AbortController()
    // Reserve missing documents immediately. Delay only the background refresh indicator.
    const timer = setTimeout(() => {
      setCatalog(current => ({ ...current, status: 'loading' }))
    }, query.publicationType && !initialEntries?.length ? 0 : 200)

    fetchPublishedPublications(controller.signal, query)
      .then(entries => {
        if (!controller.signal.aborted) setCatalog({ status: 'ready', entries })
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalog(current => ({ ...current, status: 'error' }))
      })
      .finally(() => clearTimeout(timer))

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, initialEntries])

  return catalog
}

function CatalogProgress({ status, children }) {
  if (status !== 'loading') return null
  return (
    <div className="shell catalog-progress" role="status">
      <span className="visually-hidden">{children}</span>
    </div>
  )
}

function PoetrySkeleton() {
  return (
    <ul className="poetry-documents" aria-hidden="true">
      {[0, 1, 2].map(index => (
        <li className="poetry-document skeleton" key={index}>
          <span className="poetry-document-icon"><LuFileText /></span>
          <div className="skeleton-copy">
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line skeleton-meta" />
            <div className="skeleton-line" />
          </div>
          <div className="poetry-document-link"><div className="skeleton-line skeleton-action" /></div>
        </li>
      ))}
    </ul>
  )
}

function PublicationsPage({ initialEntries }) {
  const { status, entries } = usePublicationCatalog(archiveQuery, initialEntries)

  return (
    <>
      <PageHeading title="Publicaciones">
        Artículos académicos y jurídicos y columnas de opinión, con enlaces al texto original
        cuando están disponibles.
      </PageHeading>
      <CatalogProgress status={status}>Cargando publicaciones…</CatalogProgress>
      <div className="shell section section-divider archive-list">
        <PublicationList entries={mergeArchive(entries)} Heading="h2" />
      </div>
    </>
  )
}

function ReflectionsPage({ initialEntries }) {
  const { status, entries } = usePublicationCatalog(reflectionsQuery, initialEntries)

  return (
    <>
      <PageHeading title="Reflexiones">
        Escribo sobre decisiones públicas que se sienten en la vida diaria. A veces, todo empieza
        con algo tan concreto como poder entrar a un auditorio.
      </PageHeading>
      <CatalogProgress status={status}>Cargando reflexiones…</CatalogProgress>
      {(entries.length > 0 || reflections.length > 0 || status === 'loading') && (
        <ReflectionsArchive articles={entries} webArticles={reflections} loading={status === 'loading' && !entries.length} />
      )}
      {!entries.length && !reflections.length && (status === 'ready' || status === 'error') && (
        <p className="shell section section-divider" role="status">
          {status === 'error' && 'No se pudieron cargar las reflexiones. Vuelve a intentarlo más tarde.'}
          {status === 'ready' && 'Por ahora no hay reflexiones publicadas.'}
        </p>
      )}
    </>
  )
}

function ReflectionPage() {
  const { slug } = useParams()
  const article = reflections.find(reflection => reflection.slug === slug)

  if (!article) return <NotFoundPage />

  const formattedDate = article.date && dateFormatter.format(new Date(article.date))
  return <ReflectionArticle key={slug} article={article} formattedDate={formattedDate} />
}

function PoetryPage({ initialEntries }) {
  const catalog = usePublicationCatalog(poetryQuery, initialEntries)

  return (
    <>
      <PageHeading title="desde.latencia">
        Un espacio de escritura y poesía sobre la memoria, los afectos y lo que guardamos en las
        cosas de todos los días.
      </PageHeading>
      <CatalogProgress status={catalog.status}>Cargando poesías…</CatalogProgress>
      <section className="shell section section-divider" aria-labelledby="poetry-catalog-title">
        <h2 id="poetry-catalog-title">Poesía y lecturas</h2>
        {catalog.status === 'loading' && !catalog.entries.length && <PoetrySkeleton />}
        <p role="status" className={catalog.entries.length ? 'visually-hidden' : undefined}>
          {catalog.status === 'error' && !catalog.entries.length && 'No se pudieron cargar las publicaciones. Puedes visitar mi perfil de Instagram.'}
          {catalog.status === 'ready' && (catalog.entries.length
            ? 'Publicaciones cargadas.'
            : 'Por ahora, puedes encontrar mis poemas en Instagram.')}
        </p>
        {catalog.entries.length > 0 && (
          <ul className="poetry-documents" role="list">
            {catalog.entries.map((entry) => (
              <li className="poetry-document" key={entry.slug}>
                <span className="poetry-document-icon" aria-hidden="true"><LuFileText /></span>
                <div>
                  <h3>{entry.title}</h3>
                  <p className="publication-meta">
                    <span className="poetry-document-category">{entry.category}</span>
                    {entry.date && <time dateTime={entry.date}>{dateFormatter.format(new Date(entry.date))}</time>}
                  </p>
                  {entry.summary && <p className="poetry-document-summary">{entry.summary}</p>}
                </div>
                <a
                  className="text-action poetry-document-link"
                  href={`/poesia/${encodeURIComponent(entry.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver PDF de ${entry.title} (abre en una pestaña nueva)`}
                >
                  Ver PDF <FiArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
        <LiteraryInstagramLink className="text-action literary-instagram-action">
          Seguir @desde.latencia en Instagram
        </LiteraryInstagramLink>
        <div className="literary-contact">
          <h3>Contacto literario</h3>
          <a className="text-action" href={`mailto:${poetryEmail}`}>{poetryEmail}</a>
        </div>
      </section>
    </>
  )
}

function ContactPage() {
  return (
    <>
      <PageHeading title="Contacto">
        Si quieres conversar sobre alguna de mis publicaciones, invitarme a una actividad académica
        o cultural, o proponer una colaboración, puedes escribirme por aquí.
      </PageHeading>
      <div className="shell section section-divider split-section contact-details">
        <section className="contact-channel dark" aria-labelledby="contact-channels-title">
          <h2 id="contact-channels-title">Canales de contacto</h2>
          <p className="email-address">{email}</p>
          <div className="actions">
            <a className="button light-action" href={`mailto:${email}`}>
              <FiMail aria-hidden="true" /> Escribir por correo
            </a>
            <a className="button contact-whatsapp" href={whatsapp}>
              <FaWhatsapp aria-hidden="true" /> Escribir por WhatsApp
            </a>
          </div>
          <div className="actions">
            <a className="text-action instagram-link" href={instagram}>
              Ver perfil de Instagram <FiArrowUpRight aria-hidden="true" />
            </a>
            <LinkedInLink />
          </div>
        </section>
        <section aria-labelledby="contact-topics-title">
          <h2 id="contact-topics-title">Escríbeme para:</h2>
          <dl className="contact-topics">
            <dt>Consultas profesionales</dt>
            <dd>Derecho administrativo, gestión pública, accesibilidad e inclusión.</dd>
            <dt>Publicaciones y entrevistas</dt>
            <dd>Propuestas de artículos, entrevistas y colaboraciones editoriales.</dd>
            <dt>Charlas y actividades culturales</dt>
            <dd>Invitaciones a mesas de diálogo, encuentros académicos o actividades literarias.</dd>
          </dl>
          <h3>Qué incluir en tu mensaje</h3>
          <p className="contact-note">
            Cuéntame brevemente el motivo de tu mensaje y el contexto de la consulta o propuesta.
            Si organizas una actividad, incluye la fecha, el formato y el nombre de la institución
            u organización, si corresponde.
          </p>
        </section>
      </div>
    </>
  )
}

function ArticlePage({ entries = publications, base = '/publicaciones', label = 'Publicaciones' }) {
  const { slug } = useParams()
  const article = entries.find((entry) => entry.slug === slug)

  if (!article) return <NotFoundPage />

  const relatedArticles = entries
    .filter((entry) => entry.slug !== slug)
    .map((entry) => ({ entry, shared: entry.tags.filter((tag) => article.tags.includes(tag)).length }))
    .sort((first, second) => second.shared - first.shared)
    .slice(0, 2)

  return (
    <article className="article-page">
      <header className="shell page-heading article-hero">
        <Link className="text-action back-link" to={base}>
          <FiArrowLeft aria-hidden="true" /> {label}
        </Link>
        <PublicationMeta publication={article} />
        <h1 id="titulo-pagina" tabIndex={-1}>{article.title}</h1>
        {article.subtitle && <p className="article-subtitle">{article.subtitle}</p>}
        {article.authors && <p className="byline">{article.authors}</p>}
        {article.sourceHref && <PublicationSourceLink publication={article} className="button primary-action" />}
      </header>
      <section className="shell section section-divider article-section">
        <div className="prose">
          {!article.body && <h2>Reseña editorial</h2>}
          {(article.body ?? [article.summary]).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <ul className="article-tags" role="list" aria-label="Temas">
            {article.tags.map((tag) => <li className="tag" key={tag}>{tag}</li>)}
          </ul>
        </div>
      </section>
      {relatedArticles.length > 0 && (
        <section className="tonal-section">
          <div className="shell section">
            <h2>Lecturas relacionadas</h2>
            <PublicationList entries={relatedArticles.map(({ entry }) => entry)} base={base} />
          </div>
        </section>
      )}
    </article>
  )
}

function MediaPage() {
  return (
    <PageHeading title="Medios">
      Por el momento no hay entrevistas ni participaciones verificadas disponibles para consultar aquí.
    </PageHeading>
  )
}

function NotFoundPage() {
  return (
    <>
      <PageHeading title="Página no encontrada">
        La dirección solicitada no corresponde a una página del sitio.
      </PageHeading>
      <div className="shell section section-divider actions">
        <Link className="button primary-action" to="/">Volver al inicio</Link>
        <Link className="button secondary-action" to="/publicaciones">Ver publicaciones</Link>
      </div>
    </>
  )
}

function App({ catalogs = {} }) {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sobre-mi" element={<AboutPage />} />
        <Route path="/derecho" element={<LawPage />} />
        <Route path="/publicaciones" element={<PublicationsPage initialEntries={catalogs['/publicaciones']} />} />
        <Route path="/publicaciones/:slug" element={<ArticlePage />} />
        <Route path="/reflexiones" element={<ReflectionsPage initialEntries={catalogs['/reflexiones']} />} />
        <Route path="/reflexiones/:slug" element={<ReflectionPage />} />
        <Route path="/poesia" element={<PoetryPage initialEntries={catalogs['/poesia']} />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="/medios" element={<MediaPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}

export default App
