import { useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiMail, FiMenu, FiX } from 'react-icons/fi'
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import monogramIvory from './assets/brand/rgc-monogram-ivory.svg?no-inline'
import monogramNavy from './assets/brand/rgc-monogram-navy.svg?no-inline'
import portrait from './assets/profile-ricardo.jpg'
import { publications, reflections, reflectionsIntro, selectedPublications } from './content/editorial.js'
import { email, instagram, legalFocus, name, workThemes } from './content/profile.js'
import './App.css'

const navigation = [
  ['/', 'Inicio'],
  ['/sobre-mi', 'Sobre mí'],
  ['/derecho', 'Especialización'],
  ['/publicaciones', 'Publicaciones'],
  ['/reflexiones', 'Reflexiones'],
  ['/poesia', 'Literatura'],
]

const literatureIntro =
  'Un espacio para la poesía y la escritura literaria, donde la palabra da forma a la memoria, los afectos y la experiencia cotidiana.'

const dateFormatter = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' })

function BrandLogo({ monogram, onClick }) {
  return (
    <Link className="brand" to="/" aria-label={`${name}, inicio`} onClick={onClick}>
      <img src={monogram} alt="" width="720" height="490" />
      <span>{name}</span>
    </Link>
  )
}

function Header() {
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
            <NavLink key={to} to={to} onClick={closeMenu}>{label}</NavLink>
          ))}
        </nav>
        <NavLink className="button primary-action talk-button" to="/contacto" onClick={closeMenu}>
          Hablemos
        </NavLink>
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
        <nav aria-label="Navegación del pie de página">
          {navigation.slice(1).map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
          <Link to="/contacto">Contacto</Link>
        </nav>
      </div>
    </footer>
  )
}

function Layout({ children }) {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const main = useRef(null)

  useEffect(() => {
    const heading = main.current.querySelector('h1').textContent
    document.title = pathname === '/' ? name : `${heading} · ${name}`

    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      main.current.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#contenido">Ir al contenido</a>
      <Header key={pathname} />
      <main id="contenido" ref={main} tabIndex={-1}>{children}</main>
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

function PageHeading({ title, children }) {
  return (
    <header className="shell page-heading">
      <h1>{title}</h1>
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

function TopicList({ topics }) {
  return (
    <ul className="topic-list">
      {topics.map(({ title, text }) => (
        <li key={title}>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  )
}

function PublicationMeta({ publication }) {
  return (
    <div className="publication-meta">
      <span className="tag">{publication.category}</span>
      <span>{publication.medium}</span>
      <time dateTime={publication.date}>{dateFormatter.format(new Date(publication.date))}</time>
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

function PublicationCard({ publication, base = '/publicaciones', Heading = 'h3', showSource }) {
  const action = publication.body ? 'Leer texto' : 'Leer reseña'

  return (
    <article className="publication-card">
      <PublicationMeta publication={publication} />
      <Heading>
        {publication.title}
        {publication.subtitle && <span className="publication-subtitle">{publication.subtitle}</span>}
      </Heading>
      <p>{publication.summary}</p>
      <div className="actions publication-actions">
        {showSource && publication.sourceHref && <PublicationSourceLink publication={publication} />}
        <ActionLink to={`${base}/${publication.slug}`} label={`${action} de ${publication.title}`}>
          {action}
        </ActionLink>
      </div>
    </article>
  )
}

function PublicationList({ entries, base, Heading, showSource }) {
  return (
    <div className="publication-list">
      {entries.map((publication) => (
        <PublicationCard
          key={publication.slug}
          publication={publication}
          base={base}
          Heading={Heading}
          showSource={showSource}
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
          <h1>Ricardo Guerrero<br className="hero-break" /> Custodio</h1>
          <p className="hero-descriptor">Derecho, pensamiento y ciudadanía.</p>
          <p className="hero-intro">
            Un espacio propio para compartir mi trayectoria, publicaciones y reflexiones sobre derecho,
            gestión pública, ciudadanía e inclusión, con un lugar para la literatura.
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
            Soy abogado por la Pontificia Universidad Católica del Perú y cursé estudios de posgrado en
            Derecho Constitucional y Derechos Humanos. En mi trabajo sobre accesibilidad y en mis
            publicaciones examino de qué manera las decisiones públicas afectan el ejercicio de los derechos.
          </p>
          <ActionLink to="/sobre-mi">Conocer mi trayectoria</ActionLink>
        </div>
      </section>

      <section className="tonal-section">
        <div className="shell section split-section">
          <div className="section-lead">
            <h2>Ámbitos de trabajo y pensamiento</h2>
            <ActionLink to="/derecho">Ver especialización</ActionLink>
          </div>
          <TopicList topics={workThemes} />
        </div>
      </section>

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
      <PageHeading title="Sobre mí">
        Mi trabajo reúne práctica jurídica, estudio y escritura sobre la vida pública.
      </PageHeading>
      <section className="shell section section-divider about-profile">
        <div className="prose">
          <h2>Perfil profesional</h2>
          <p>
            Soy abogado y mi enfoque profesional comprende el derecho administrativo y la gestión pública.
            He participado en proyectos de accesibilidad y autonomía para personas con discapacidad, así
            como en iniciativas de ajustes razonables para la inclusión laboral.
          </p>
          <h2>Trayectoria y formación</h2>
          <p>
            Me formé como abogado en la Pontificia Universidad Católica del Perú y cursé estudios
            de posgrado en Derecho Constitucional y Derechos Humanos en la Universidad Nacional
            Mayor de San Marcos.
          </p>
          <p>
            En 2020 publiqué con Mariela Noles Cotito un estudio sobre la respuesta del Estado peruano
            a la pandemia desde la perspectiva de la discapacidad. También he escrito sobre
            accesibilidad en las elecciones y el derecho a participar en la vida pública.
          </p>
        </div>
        <Portrait />
      </section>
      <section className="tonal-section">
        <div className="shell section split-section">
          <h2>Temas que orientan mi trabajo</h2>
          <TopicList topics={workThemes} />
        </div>
      </section>
      <section className="shell section split-section">
        <h2>Escritura y literatura</h2>
        <div className="measure">
          <p>
            La escritura me permite examinar cómo las decisiones jurídicas repercuten en la vida
            cotidiana. La poesía ocupa otro lugar en esa misma práctica de escritura, con atención
            a la memoria, los afectos y la experiencia personal.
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
      <section className="tonal-section">
        <div className="shell section split-section">
          <h2>Temas de interés</h2>
          <TopicList topics={legalFocus} />
        </div>
      </section>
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

function PublicationsPage() {
  return (
    <>
      <PageHeading title="Publicaciones">
        Artículos académicos y jurídicos y columnas publicadas en otros medios. Puedes abrir
        el texto original en su medio o consultar la reseña editorial.
      </PageHeading>
      <div className="shell section section-divider archive-list">
        <PublicationList entries={publications} Heading="h2" showSource />
      </div>
    </>
  )
}

function ReflectionsPage() {
  return (
    <>
      <PageHeading title="Reflexiones">{reflectionsIntro}</PageHeading>
      {reflections.length > 0 ? (
        <div className="shell section section-divider archive-list">
          <PublicationList entries={reflections} base="/reflexiones" Heading="h2" />
        </div>
      ) : (
        <section className="shell section section-divider">
          <h2>Columnas para seguir leyendo</h2>
          <PublicationList entries={publications.filter(({ category }) => category === 'Columna')} />
        </section>
      )}
    </>
  )
}

function PoetryPage() {
  return (
    <>
      <PageHeading title="Literatura">{literatureIntro}</PageHeading>
      <section className="shell section section-divider prose">
        <h2>Poesía y lecturas</h2>
        <p>Aún no hay poemas ni registros de lectura disponibles en este espacio.</p>
        <p>Mientras tanto, puedes leer las columnas de opinión de Ricardo en su archivo editorial.</p>
        <ActionLink to="/publicaciones">Ver publicaciones</ActionLink>
      </section>
    </>
  )
}

function ContactPage() {
  return (
    <>
      <PageHeading title="Contacto">
        Puedes escribirme para conversar sobre una consulta profesional o proponer una publicación,
        entrevista, charla o actividad cultural.
      </PageHeading>
      <section className="shell section section-divider contact-details">
        <h2>Correo electrónico</h2>
        <p className="email-address">{email}</p>
        <a className="button primary-action" href={`mailto:${email}`}>
          <FiMail aria-hidden="true" /> Escribir por correo
        </a>
        <a className="text-action instagram-link" href={instagram}>
          Instagram <FiArrowUpRight aria-hidden="true" />
        </a>
      </section>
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
        <h1>{article.title}</h1>
        {article.subtitle && <p className="article-subtitle">{article.subtitle}</p>}
        {article.authors && <p className="byline">{article.authors}</p>}
        {article.sourceHref && <PublicationSourceLink publication={article} className="button primary-action" />}
      </header>
      <section className="shell section section-divider article-section">
        <div className="prose">
          {!article.body && <h2>Reseña editorial</h2>}
          {(article.body ?? [article.summary]).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <ul className="article-tags" aria-label="Temas">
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

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sobre-mi" element={<AboutPage />} />
        <Route path="/derecho" element={<LawPage />} />
        <Route path="/publicaciones" element={<PublicationsPage />} />
        <Route path="/publicaciones/:slug" element={<ArticlePage />} />
        <Route path="/reflexiones" element={<ReflectionsPage />} />
        <Route path="/reflexiones/:slug" element={<ArticlePage entries={reflections} base="/reflexiones" label="Reflexiones" />} />
        <Route path="/poesia" element={<PoetryPage />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="/medios" element={<MediaPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}

export default App
