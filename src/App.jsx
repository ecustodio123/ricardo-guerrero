import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaUniversalAccess,
} from 'react-icons/fa'
import {
  FiArrowUpRight,
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiFileText,
  FiMail,
  FiMic,
  FiPenTool,
} from 'react-icons/fi'
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import editorialHero from './assets/editorial-hero.png'
import profilePlaceholder from './assets/profile-ricardo.jpg'
import './App.css'

const legalTopics = [
  'Derecho administrativo',
  'Transparencia pública',
  'Protección de datos',
  'Accesibilidad',
  'Derechos fundamentales',
]

const publications = [
  {
    slug: 'discapacidad-en-emergencia',
    category: 'Artículo académico',
    title: 'La discapacidad en emergencia',
    subtitle: 'Una aproximación a las medidas adoptadas por el Estado peruano frente a la pandemia.',
    medium: 'IUS ET VERITAS',
    date: 'Diciembre 2020',
    tags: ['Accesibilidad', 'Pandemia', 'Derechos humanos'],
    readTime: '8 min',
    sourceHref: 'https://revistas.pucp.edu.pe/index.php/iusetveritas/article/download/23072/22066/',
    text: 'Análisis coescrito sobre discapacidad, pandemia, políticas públicas y obligaciones estatales desde un enfoque de derechos humanos.',
    body: [
      'La emergencia sanitaria reveló que la accesibilidad no puede tratarse como un asunto lateral de la política pública. Cuando el Estado organiza servicios, información, bonos, restricciones de movilidad o canales de atención, también decide quién puede ejercer sus derechos con autonomía y quién queda obligado a pedir excepciones.',
      'Desde un enfoque de derechos humanos, la discapacidad no se explica por el cuerpo de una persona, sino por las barreras que el entorno produce y normaliza. Esa diferencia cambia la pregunta jurídica: no se trata de adaptar tarde una regla general, sino de diseñar instituciones que no excluyan desde el inicio.',
      'Durante una crisis, las personas con discapacidad enfrentan riesgos agravados: información inaccesible, servicios de salud poco preparados, trámites digitales sin criterios inclusivos y medidas económicas que no siempre reconocen necesidades de apoyo. La respuesta pública debe mirar esas condiciones con anticipación.',
      'Pensar la nueva normalidad exige pasar de la reacción al diseño. Accesibilidad, datos, lenguaje claro, participación y ajustes razonables no son favores administrativos. Son obligaciones concretas para que la ciudadanía exista en igualdad de condiciones.',
    ],
  },
  {
    slug: 'nos-tenemos-que-poner-de-moda',
    category: 'Columna',
    title: '¿Nos tenemos que poner de moda?',
    subtitle: 'El círculo vicioso para las personas con discapacidad.',
    medium: 'Jugo.pe',
    date: '8 diciembre 2022',
    tags: ['Discapacidad', 'Representación', 'Vida pública'],
    readTime: '5 min',
    sourceHref: 'https://jugo.pe/nos-tenemos-que-poner-de-moda/',
    text: 'Reflexión sobre inclusión, representación y las condiciones que siguen empujando a las personas con discapacidad a explicar lo evidente.',
    body: [
      'Cada cierto tiempo la discapacidad aparece en la conversación pública como novedad, campaña o gesto de empatía. El problema es que esa atención suele depender de una moda, de una historia conmovedora o de una fecha conmemorativa, no de una convicción institucional sostenida.',
      'Las personas con discapacidad no necesitan estar de moda para ser consideradas en el diseño de una ciudad, una escuela, una oficina pública o una plataforma digital. Necesitan que el derecho se tome en serio antes de que la exclusión se vuelva noticia.',
      'El círculo vicioso comienza cuando la accesibilidad se piensa como una concesión excepcional. Primero se excluye; luego se pide paciencia; después se ofrece una solución parcial; finalmente se celebra el mínimo avance como si fuera una política transformadora.',
      'Salir de ese ciclo exige menos gesto y más decisión. La inclusión no se mide solo por presencia simbólica, sino por condiciones concretas: información comprensible, espacios transitables, participación efectiva y autoridades capaces de entender que la igualdad también se administra.',
    ],
  },
  {
    slug: 'a-quien-no-vimos-en-estas-elecciones',
    category: 'Columna',
    title: '¿A quién no vimos en estas elecciones?',
    subtitle: 'Participación política, accesibilidad y ciudadanía.',
    medium: 'Jugo.pe',
    date: '6 octubre 2022',
    tags: ['Elecciones', 'Ciudadanía', 'Accesibilidad'],
    readTime: '5 min',
    sourceHref: 'https://jugo.pe/a-quien-no-vimos-en-estas-elecciones/',
    text: 'Una lectura sobre campañas, democracia y las ausencias que revelan cómo se piensa la participación de las personas con discapacidad.',
    body: [
      'Una elección no solo muestra candidatos, propuestas y resultados. También muestra ausencias. Nos permite ver quiénes fueron convocados a la conversación pública y quiénes quedaron fuera de la imagen de ciudadanía que una campaña decide construir.',
      'Cuando la accesibilidad no aparece en los debates, en los locales de votación, en la comunicación política o en los planes de gobierno, el mensaje es claro: hay personas cuya participación se considera secundaria. La democracia pierde calidad cuando acepta esa omisión como costumbre.',
      'Hablar de discapacidad en elecciones no consiste únicamente en garantizar una rampa el día de la votación. Implica revisar cómo se informa, cómo se consulta, cómo se escuchan demandas y cómo se diseñan políticas que reconozcan experiencias diversas de ciudadanía.',
      'La pregunta por quienes no vimos es, al mismo tiempo, una pregunta por el país que imaginamos. Si la política pública no incorpora a las personas con discapacidad como sujetos políticos, la representación se queda incompleta desde su origen.',
    ],
  },
  {
    slug: 'inconstitucionalidad-articulos-234-326-codigo-civil',
    category: 'Artículo jurídico',
    title: 'La inconstitucionalidad de los artículos 234 y 326 del Código Civil',
    subtitle: 'Abriendo caminos en la homosexualidad.',
    medium: 'Enfoque Derecho',
    date: '25 octubre 2010',
    tags: ['Igualdad', 'Familia', 'Derecho constitucional'],
    readTime: '6 min',
    sourceHref: 'https://enfoquederecho.com/la-inconstitucionalidad-de-los-articulos-234-y-326-del-codigo-civil-abriendo-caminos-en-la-homosexualidad/',
    text: 'Texto temprano sobre igualdad, familia y lectura constitucional del Código Civil peruano.',
    body: [
      'El derecho de familia no puede leerse aislado de la Constitución. Las normas civiles que regulan vínculos, convivencia y reconocimiento jurídico deben dialogar con principios superiores como igualdad, dignidad, libre desarrollo de la personalidad y prohibición de discriminación.',
      'Cuando una norma reserva determinados efectos jurídicos a una sola forma de pareja, corresponde preguntarse si esa diferencia tiene una justificación constitucional suficiente o si reproduce una exclusión basada en orientación sexual. Esa pregunta no es solo técnica; afecta proyectos de vida concretos.',
      'El debate sobre los artículos 234 y 326 del Código Civil permite revisar cómo el lenguaje legal puede ampliar o cerrar ciudadanía. Allí donde el derecho reconoce familia, también distribuye protección, seguridad patrimonial, estabilidad y pertenencia social.',
      'Una lectura constitucional exige abrir caminos de igualdad. No para borrar diferencias personales, sino para impedir que el Estado convierta esas diferencias en jerarquías jurídicas.',
    ],
  },
]

const mediaAppearances = [
  {
    type: 'Entrevista',
    title: 'Accesibilidad, ciudadanía y barreras cotidianas',
    outlet: 'Conversación pública',
    date: '2024',
    format: 'Video',
    summary:
      'Una entrevista sobre los retos de accesibilidad en servicios, espacios públicos y participación ciudadana.',
  },
  {
    type: 'Podcast',
    title: 'Derechos humanos desde la experiencia vivida',
    outlet: 'Mesa de diálogo',
    date: '2023',
    format: 'Audio',
    summary:
      'Diálogo sobre discapacidad, igualdad, trato digno y el papel del derecho frente a barreras institucionales.',
  },
  {
    type: 'Nota',
    title: 'La inclusión también se decide en la gestión pública',
    outlet: 'Medio digital',
    date: '2022',
    format: 'Texto',
    summary:
      'Participación en una nota sobre políticas públicas, accesibilidad y decisiones administrativas con impacto real.',
  },
  {
    type: 'Charla',
    title: 'Poesía, memoria y vida pública',
    outlet: 'Encuentro cultural',
    date: '2022',
    format: 'Registro',
    summary:
      'Lectura y conversación sobre la escritura como espacio de memoria, cuerpo, escucha y comunidad.',
  },
]

const legalFocus = [
  {
    title: 'Accesibilidad y discapacidad',
    text: 'Derechos, ajustes razonables, eliminación de barreras y participación efectiva en servicios, espacios e instituciones.',
  },
  {
    title: 'Transparencia y gestión pública',
    text: 'Acceso a la información, deber de motivación, rendición de cuentas y relación entre administración y ciudadanía.',
  },
  {
    title: 'Protección de datos',
    text: 'Tratamiento de información personal, deberes de entidades públicas y privadas, consentimiento y garantías para las personas.',
  },
  {
    title: 'Derechos fundamentales',
    text: 'Lecturas constitucionales sobre igualdad, dignidad, no discriminación y control del poder público.',
  },
]

const legalFormats = [
  'Asesoría legal independiente',
  'Artículos y comentarios jurídicos',
  'Charlas sobre accesibilidad y derechos',
  'Colaboraciones académicas y editoriales',
]

const poems = [
  {
    title: 'Cuaderno de la intemperie',
    text: 'Poemas sobre la ciudad, la espera, el cuerpo y las formas discretas de permanecer.',
  },
  {
    title: 'Una silla frente al mar',
    text: 'Una imagen de contemplación y resistencia frente al horizonte, la memoria y el movimiento.',
  },
  {
    title: 'Los nombres de la casa',
    text: 'Versos sobre origen, familia y esas palabras domésticas que sostienen una historia personal.',
  },
]

const appearances = [
  'Lecturas y recitales',
  'Conversaciones sobre poesía',
  'Charlas sobre derechos y accesibilidad',
]

const poetryThemes = [
  'Memoria',
  'Cuerpo',
  'Ciudad',
  'Afectos',
  'Voz pública',
]

const poetryMoments = [
  {
    label: 'Lectura',
    title: 'Poemas en voz alta',
    text: 'Registros de lecturas, recitales y encuentros donde el poema se comparte con otros.',
  },
  {
    label: 'Publicación',
    title: 'Textos y cuadernos',
    text: 'Poemas, series y cuadernos reunidos con una lectura atenta a la memoria y la experiencia.',
  },
  {
    label: 'Conversación',
    title: 'Poesía y vida pública',
    text: 'Espacios para hablar de palabra, derechos, memoria, accesibilidad y cultura.',
  },
]

const contactReasons = [
  'Consultas profesionales vinculadas a derecho público y accesibilidad.',
  'Charlas sobre derechos fundamentales, transparencia o inclusión.',
  'Entrevistas, publicaciones, columnas y colaboraciones editoriales.',
  'Lecturas poéticas, recitales y actividades culturales.',
]

const contactChannels = [
  {
    icon: <FaInstagram aria-hidden="true" />,
    label: 'Instagram',
    text: 'Lecturas, publicaciones y actividad personal.',
    href: 'https://www.instagram.com/rguerrerocustodio/',
  },
  {
    icon: <FaFacebookF aria-hidden="true" />,
    label: 'Facebook',
    text: 'Contacto social y circulación de contenidos.',
    href: 'https://www.facebook.com/',
  },
  {
    icon: <FaTiktok aria-hidden="true" />,
    label: 'TikTok',
    text: 'Videos breves, lecturas y registro audiovisual.',
    href: 'https://www.tiktok.com/',
  },
]

const aboutHighlights = [
  {
    label: 'Formación',
    title: 'Abogado por la PUCP',
    text: 'Formación jurídica con estudios de posgrado vinculados al derecho constitucional y los derechos humanos.',
  },
  {
    label: 'Trabajo',
    title: 'Práctica independiente',
    text: 'Asesoría, escritura jurídica y participación en conversaciones públicas sobre derechos, Estado y ciudadanía.',
  },
  {
    label: 'Escritura',
    title: 'Poesía y palabra pública',
    text: 'Una búsqueda literaria conectada con la memoria, el cuerpo, la ciudad y los vínculos humanos.',
  },
]

const aboutPrinciples = [
  'Accesibilidad como condición de ciudadanía.',
  'Derechos fundamentales explicados con claridad.',
  'Transparencia y responsabilidad en la vida pública.',
  'Poesía como una forma de escucha y encuentro.',
]

const homeFeatures = [
  {
    icon: <FiBriefcase aria-hidden="true" />,
    label: 'Derecho',
    title: 'Mirada jurídica',
    text: 'Análisis y opinión sobre Estado, derechos fundamentales, accesibilidad y decisiones públicas que impactan la vida cotidiana.',
    to: '/derecho',
  },
  {
    icon: <FiBookOpen aria-hidden="true" />,
    label: 'Poesía',
    title: 'Obra y lecturas',
    text: 'Poemas, lecturas y registros de una escritura atenta al cuerpo, la memoria, la ciudad y los afectos.',
    to: '/poesia',
  },
  {
    icon: <FiMic aria-hidden="true" />,
    label: 'Encuentros',
    title: 'Charlas y recitales',
    text: 'Invitaciones para charlas, entrevistas, publicaciones, conversaciones profesionales y actividades literarias.',
    to: '/contacto',
  },
]

function Layout({ children }) {
  const { t } = useTranslation()

  return (
    <>
      <header className="site-header" aria-label="Navegación principal">
        <div className="header-shell">
          <Link className="brand-lockup" to="/" aria-label="Inicio">
            <span className="brand-mark">RG</span>
            <span>
              <strong>Ricardo Guerrero</strong>
              <small>Derecho, poesía y palabra pública</small>
            </span>
          </Link>
          <div className="header-actions">
            <nav>
              <NavLink to="/">Inicio</NavLink>
              <NavLink to="/sobre-mi">{t('nav.about')}</NavLink>
              <NavLink to="/derecho">{t('nav.law')}</NavLink>
              <NavLink to="/poesia">{t('nav.poetry')}</NavLink>
              <NavLink to="/medios">Medios</NavLink>
            </nav>
            <Link className="talk-button" to="/contacto">
              Hablemos
            </Link>
          </div>
        </div>
      </header>
      {children}
      <Footer />
    </>
  )
}

function HomePage() {
  return (
    <Layout>
      <main>
        <section
          className="dual-hero"
          aria-label="Entrada principal"
        >
          <div className="dual-hero-center">
            <div className="hero-name-block">
              <h1>Ricardo Guerrero Custodio</h1>
              <p className="hero-text">
                Derecho, poesía y palabra pública reunidos en un archivo
                personal de trayectoria, artículos, poemas y lecturas.
              </p>
              {/* <div className="hero-social" aria-label="Redes sociales">
                <a href="https://www.instagram.com/rguerrerocustodio/" aria-label="Instagram">
                  <FaInstagram aria-hidden="true" />
                </a>
                <a href="https://www.facebook.com/" aria-label="Facebook">
                  <FaFacebookF aria-hidden="true" />
                </a>
                <a href="https://www.tiktok.com/" aria-label="TikTok">
                  <FaTiktok aria-hidden="true" />
                </a>
              </div> */}
            </div>

            <figure>
              <img
                src={profilePlaceholder}
                alt="Retrato editorial de Ricardo Guerrero Custodio"
              />
            </figure>
          </div>

          <div className="hero-choice-grid">
            <Link className="facet-panel law-facet" to="/derecho">
              <span>Derecho</span>
              <h2>Trayectoria, práctica y artículos jurídicos</h2>
              <p>
                Perfil profesional, áreas de trabajo y publicaciones sobre
                accesibilidad, transparencia, datos y ciudadanía.
              </p>
              <FiArrowUpRight aria-hidden="true" />
            </Link>

            <Link className="facet-panel poetry-facet" to="/poesia">
              <span>Poesía</span>
              <h2>Poemas, publicaciones y lecturas</h2>
              <p>
                Obra poética, registros de lectura y textos donde la palabra
                explora memoria, cuerpo, ciudad y encuentro.
              </p>
              <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="home-statement">
          <div className="statement-kicker">
            <span>Dos oficios</span>
            <span>Una misma palabra</span>
          </div>
          <blockquote>
            Entre expedientes, poemas y vida pública, Ricardo construye una voz
            donde el derecho y la poesía dialogan con la dignidad de las personas.
          </blockquote>
          <div className="statement-notes" aria-label="Ejes de la web">
            <p>
              El derecho aparece como defensa de ciudadanía, accesibilidad y
              vida pública.
            </p>
            <p>
              La poesía abre un espacio para memoria, cuerpo, afectos y
              conversación.
            </p>
          </div>
        </section>

        <section className="home-feature-grid" aria-label="Áreas principales">
          {homeFeatures.map((item) => (
            <article key={item.title}>
              {item.icon}
              <span>{item.label}</span>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
              <Link to={item.to}>
                Explorar <FiArrowUpRight aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>

        <section className="home-editorial">
          <div className="home-editorial-copy">
            <p className="section-label">Sobre el proyecto</p>
            <h2>Una presencia digital para reunir pensamiento, obra y conversación.</h2>
            <p>
              La web reúne su faceta profesional y literaria: artículos sobre
              derecho y políticas públicas, poemas, lecturas, entrevistas y
              colaboraciones con instituciones y espacios culturales.
            </p>
          </div>
          <figure>
            <img
              src={editorialHero}
              alt="Libros, cuaderno y pluma sobre un escritorio sobrio"
            />
          </figure>
        </section>

        <section className="home-publications">
          <div className="section-heading">
            <p className="section-label">Lecturas recientes</p>
            <h2>Ideas publicadas para leer con calma</h2>
            <p>
              Artículos y columnas sobre accesibilidad, derechos y ciudadanía,
              reunidos en un archivo propio para consultar, compartir y seguir
              ampliando.
            </p>
            {/* <span className="carousel-hint">Desliza para ver todos los artículos</span> */}
          </div>
          <div className="featured-strip">
            {publications.slice(0, 3).map((publication) => (
              <PublicationCard
                key={publication.title}
                publication={publication}
              />
            ))}
          </div>
          <Link className="secondary-action publications-more-link" to="/derecho">
            Ver más lecturas <FiArrowUpRight aria-hidden="true" />
          </Link>
        </section>

        <section className="content-section home-media-preview">
          <div className="section-heading">
            <p className="section-label">Medios</p>
            <h2>Entrevistas y apariciones públicas</h2>
            <p>
              Un registro de conversaciones, notas y participaciones donde
              Ricardo comparte su mirada sobre accesibilidad, derechos, poesía
              y vida pública.
            </p>
          </div>
          <div className="media-preview-list">
            {mediaAppearances.map((item) => (
              <MediaCard key={item.title} item={item} compact />
            ))}
          </div>
          <Link className="secondary-action media-preview-link" to="/medios">
            Ver archivo de medios <FiArrowUpRight aria-hidden="true" />
          </Link>
        </section>

        <section className="home-invite">
          <div>
            <p className="section-label">Colaboraciones</p>
            <h2>Charlas, publicaciones, entrevistas y recitales.</h2>
          </div>
          <Link className="primary-action" to="/contacto">
            <FiMail aria-hidden="true" />
            Contactar
          </Link>
        </section>
      </main>
    </Layout>
  )
}

function AboutPage() {
  return (
    <Layout>
      <main>
        <section className="about-hero">
          <div className="about-hero-copy">
            <p className="eyebrow">Sobre mí</p>
            <h1>Una trayectoria entre el derecho, la palabra y lo público.</h1>
            <p>
              Ricardo Guerrero es abogado independiente y poeta. Su trabajo
              articula reflexión jurídica, derechos fundamentales, accesibilidad
              y escritura literaria.
            </p>
          </div>
          <figure>
            <img
              src={profilePlaceholder}
              alt="Retrato de Ricardo Guerrero"
            />
          </figure>
        </section>

        <section className="content-section about-intro">
          <div className="about-intro-label">
            <p className="section-label">Biografía</p>
            <h2>Perfil</h2>
          </div>
          <div className="about-copy">
            <p>
              Ricardo Guerrero es abogado egresado de la Pontificia Universidad
              Católica del Perú y cuenta con formación de posgrado vinculada al
              derecho constitucional y los derechos humanos.
            </p>
            <p>
              Su perfil reúne práctica legal, escritura pública y poesía. Desde
              esos campos aborda temas como accesibilidad, transparencia,
              inclusión, ciudadanía y memoria, con una mirada que busca unir
              precisión técnica y sensibilidad humana.
            </p>
            <p>
              Su biografía se presenta como una continuidad entre formación,
              experiencia e intereses: una manera de ejercer el derecho y la
              escritura desde la claridad, la dignidad y el diálogo público.
            </p>
          </div>
        </section>

        <section className="content-section about-highlight-grid">
          {aboutHighlights.map((item) => (
            <article key={item.title}>
              <span>{item.label}</span>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </article>
          ))}
        </section>

        <section className="content-section about-principles">
          <div>
            <p className="section-label">Ejes</p>
            <h2>Temas que atraviesan su trabajo</h2>
          </div>
          <ul>
            {aboutPrinciples.map((item) => (
              <li key={item}>
                <FiArrowUpRight aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="content-section about-writing">
          <div className="about-writing-card">
            <FiBriefcase aria-hidden="true" />
            <h2>Derecho</h2>
            <p>
              Un espacio para explicar problemas públicos, derechos y decisiones
              institucionales con lenguaje claro.
            </p>
            <Link to="/derecho">
              Ver mirada jurídica <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          <div className="about-writing-card">
            <FiPenTool aria-hidden="true" />
            <h2>Poesía</h2>
            <p>
              Una escritura que observa la vida cotidiana, el cuerpo, la memoria
              y los vínculos que sostienen una voz propia.
            </p>
            <Link to="/poesia">
              Ver obra poética <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  )
}

function LawPage() {
  return (
    <Layout>
      <main>
        <section className="law-hero">
          <div>
            <p className="eyebrow">Derecho</p>
            <h1>Derecho público, accesibilidad y ciudadanía.</h1>
            <p>
              Una mirada jurídica orientada a derechos fundamentales,
              transparencia, protección de datos y decisiones públicas que
              impactan la vida cotidiana.
            </p>
            <Link className="primary-action" to="/contacto">
              <FiMail aria-hidden="true" />
              Consultar
            </Link>
          </div>
          <aside>
            <span>Perfil legal</span>
            <strong>Abogado independiente</strong>
            <p>
              Formación PUCP y estudios vinculados al derecho constitucional y
              los derechos humanos.
            </p>
          </aside>
        </section>

        <section className="content-section law-intro">
          <article>
            <FaUniversalAccess aria-hidden="true" />
            <h2>Accesibilidad como condición de ciudadanía</h2>
            <p>
              El enfoque jurídico de Ricardo pone atención en las barreras que
              impiden participar, informarse, reclamar y ejercer derechos en
              igualdad de condiciones.
            </p>
          </article>
          <div>
            <p>
              Aquí se ordenan los temas que atraviesan su práctica y escritura
              jurídica: problemas públicos explicados con lenguaje claro, sin
              perder rigor técnico.
            </p>
            <ul className="check-list">
              {legalFormats.map((item) => (
                <li key={item}>
                  <FiCheckCircle aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="content-section law-focus-section">
          <div className="section-heading">
            <p className="section-label">Áreas de interés</p>
            <h2>Temas desde los que lee la vida pública</h2>
          </div>
          <div className="law-focus-grid">
            {legalFocus.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section law-topics-band">
          <p className="section-label">Líneas</p>
          <div className="topic-list">
            {legalTopics.map((topic) => (
              <span key={topic}>{topic}</span>
            ))}
          </div>
        </section>

        <section className="content-section law-articles-section">
          <div className="section-heading">
            <p className="section-label">Artículos</p>
            <h2>Lecturas jurídicas para abrir conversación</h2>
            <p>
              Publicaciones con medio, fecha y lectura completa dentro del
              archivo de la web, desde artículos académicos hasta columnas de
              opinión.
            </p>
          </div>
          <div className="article-grid">
            {publications.map((publication) => (
              <PublicationCard
                key={publication.title}
                publication={publication}
              />
            ))}
          </div>
        </section>

        <section className="content-section law-contact">
          <div>
            <p className="section-label">Colaboración profesional</p>
            <h2>Consultas, charlas y publicaciones jurídicas.</h2>
          </div>
          <p>
            Para propuestas relacionadas con accesibilidad, derechos,
            transparencia, protección de datos o reflexión jurídica pública.
          </p>
          <Link className="secondary-action" to="/contacto">
            Escribir a Ricardo <FiArrowUpRight aria-hidden="true" />
          </Link>
        </section>
      </main>
    </Layout>
  )
}

function PoetryPage() {
  return (
    <Layout>
      <main>
        <section className="poetry-hero">
          <div className="poetry-hero-copy">
            <p className="eyebrow">Poesía</p>
            <h1>Una escritura para memoria, cuerpo y encuentro.</h1>
            <p>
              La poesía aparece como una forma de escucha: un lugar donde la
              experiencia personal se vuelve palabra compartida, lectura pública
              y conversación.
            </p>
          </div>
          <figure>
            <img
              src={editorialHero}
              alt="Cuaderno abierto y pluma sobre una mesa de trabajo"
            />
          </figure>
        </section>

        <section className="content-section poetry-statement">
          <div className="poetry-statement-copy">
            <p className="section-label">La voz</p>
            <h2>Una poesía atravesada por experiencia, ciudad y escucha.</h2>
            <p>
              La obra poética de Ricardo se organiza como un archivo sensible:
              poemas, lecturas y registros que conectan la vida cotidiana con
              preguntas sobre memoria, dignidad y presencia.
            </p>
          </div>
          <div className="poetry-statement-panel">
            <div className="poetry-theme-list">
              {poetryThemes.map((theme) => (
                <span key={theme}>{theme}</span>
              ))}
            </div>
            <div className="poetry-mini-notes">
              <article>
                <strong>Textos</strong>
                <p>Poemas y series para leer con calma.</p>
              </article>
              <article>
                <strong>Lecturas</strong>
                <p>Recitales, entrevistas y voz en vivo.</p>
              </article>
              <article>
                <strong>Archivo</strong>
                <p>Publicaciones reunidas por fecha y tema.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="content-section poetry-archive">
          <div className="section-heading">
            <p className="section-label">Poemas</p>
            <h2>Archivo poético</h2>
            <p>
              Poemas organizados como piezas de un mismo recorrido: títulos,
              temas y extractos que invitan a entrar en una voz íntima y pública.
            </p>
          </div>
          <div className="poem-list">
            {poems.map((poem) => (
              <article key={poem.title}>
                <span>Poema</span>
                <h3>{poem.title}</h3>
                <p>{poem.text}</p>
                <Link to="/contacto">
                  Leer poema <FiArrowUpRight aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section poetry-moments">
          {poetryMoments.map((item) => (
            <article key={item.title}>
              <span>{item.label}</span>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </article>
          ))}
        </section>

        <section className="content-section poetry-video-section">
          <div>
            <p className="section-label">Audiovisual</p>
            <h2>Lecturas y recitales</h2>
          </div>
          <div>
            <p>
              Lecturas en voz alta, entrevistas y registros de recitales donde
              la poesía sale de la página y se vuelve encuentro.
            </p>
            <ul className="plain-list">
              {appearances.map((item) => (
                <li key={item}>
                  <FiMic aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="content-section poetry-contact">
          <div>
            <p className="section-label">Invitaciones</p>
            <h2>Recitales, publicaciones y conversaciones literarias.</h2>
          </div>
          <Link className="primary-action" to="/contacto">
            <FiMail aria-hidden="true" />
            Invitar a Ricardo
          </Link>
        </section>
      </main>
    </Layout>
  )
}

function ContactPage() {
  return (
    <Layout>
      <main>
        <section className="contact-hero">
          <div>
            <p className="eyebrow">Hablemos</p>
            <h1>Colaboraciones, consultas, publicaciones y recitales.</h1>
            <p>
              Un punto de contacto para coordinar asesorías, charlas,
              entrevistas, artículos, lecturas y encuentros culturales.
            </p>
          </div>
          <aside>
            <FiMail aria-hidden="true" />
            <span>Correo</span>
            <a className="contact-email" href="mailto:guerrerocustodio.ricardo@gmail.com">
              <span>guerrerocustodio.ricardo@</span>
              <span>gmail.com</span>
            </a>
          </aside>
        </section>

        <section className="content-section contact-main">
          <div className="contact-intent">
            <p className="section-label">Motivos de contacto</p>
            <h2>Propuestas claras, desde el derecho o desde la poesía.</h2>
            <p>
              Para orientar mejor el primer mensaje, conviene indicar el tema,
              el tipo de colaboración, fechas tentativas y si se trata de una
              consulta profesional, una publicación o una actividad cultural.
            </p>
            <ul className="check-list">
              {contactReasons.map((reason) => (
                <li key={reason}>
                  <FiCheckCircle aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
          </div>

          <form className="contact-form" aria-label="Formulario de contacto visual">
            <div>
              <label htmlFor="name">Nombre</label>
              <input id="name" name="name" placeholder="Nombre y apellido" />
            </div>
            <div>
              <label htmlFor="email">Correo</label>
              <input id="email" name="email" placeholder="correo@ejemplo.com" type="email" />
            </div>
            <div>
              <label htmlFor="reason">Motivo</label>
              <select id="reason" name="reason" defaultValue="">
                <option value="" disabled>Elige el motivo</option>
                <option>Consulta profesional</option>
                <option>Charla o entrevista</option>
                <option>Publicación o colaboración</option>
                <option>Recital o lectura</option>
              </select>
            </div>
            <div>
              <label htmlFor="message">Mensaje</label>
              <textarea
                id="message"
                name="message"
                placeholder="Resume la propuesta, fecha tentativa y contexto"
                rows="5"
              />
            </div>
            <a className="primary-action" href="mailto:guerrerocustodio.ricardo@gmail.com">
              <FiMail aria-hidden="true" />
              Enviar por correo
            </a>
          </form>
        </section>

        <section className="content-section contact-channels">
          <div className="section-heading">
            <p className="section-label">Redes</p>
            <h2>Otros espacios de contacto</h2>
          </div>
          <div className="channel-grid">
            {contactChannels.map((channel) => (
              <a href={channel.href} key={channel.label}>
                {channel.icon}
                <span>{channel.label}</span>
                <p>{channel.text}</p>
                <FiArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <section className="content-section contact-note">
          <FiCalendar aria-hidden="true" />
          <p>
            Para invitaciones con fecha, incluye ciudad, modalidad, público
            estimado y objetivo del encuentro. Eso ayuda a responder con mayor
            claridad.
          </p>
        </section>
      </main>
    </Layout>
  )
}

function ArticlePage() {
  const { slug } = useParams()
  const article = publications.find((publication) => publication.slug === slug)

  if (!article) {
    return <NotFoundPage />
  }

  const relatedArticles = publications
    .filter((publication) => publication.slug !== article.slug)
    .slice(0, 2)

  return (
    <Layout>
      <main>
        <article className="article-page">
          <header className="article-hero">
            <Link className="article-back-link" to="/derecho">
              <FiArrowUpRight aria-hidden="true" />
              Volver a artículos
            </Link>

            <div className="article-magazine-meta" aria-label="Datos de publicación">
              <div>
                <span>Categoría</span>
                <strong>{article.category}</strong>
              </div>
              <div>
                <span>Medio</span>
                <strong>{article.medium}</strong>
              </div>
              <div>
                <span>Fecha</span>
                <strong>{article.date}</strong>
              </div>
              <div>
                <span>Lectura</span>
                <strong>{article.readTime}</strong>
              </div>
            </div>

            <div className="article-title-block">
              <h1>{article.title}</h1>
              <p>{article.subtitle}</p>
            </div>
          </header>

          <section className="article-body">
            <aside className="article-sidebar">
              <p className="section-label">Temas</p>
              <div className="article-tag-list">
                {article.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </aside>
            <div className="article-content">
              {article.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section className="content-section related-articles">
            <div className="section-heading">
              <p className="section-label">Más lecturas</p>
              <h2>También puede interesarte</h2>
            </div>
            <div className="related-list">
              {relatedArticles.map((publication) => (
                <Link key={publication.title} to={`/publicaciones/${publication.slug}`}>
                  <span>{publication.category}</span>
                  <strong>{publication.title}</strong>
                  <small>{publication.medium} · {publication.date}</small>
                  <FiArrowUpRight aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>
    </Layout>
  )
}

function MediaPage() {
  return (
    <Layout>
      <main>
        <section className="media-hero">
          <div>
            <p className="eyebrow">Medios</p>
            <h1>Entrevistas, notas y conversaciones públicas.</h1>
          </div>
          <p>
            Este apartado reúne apariciones, entrevistas y registros donde la
            práctica jurídica y la escritura de Ricardo entran en conversación
            con medios, instituciones y espacios culturales.
          </p>
        </section>

        <section className="content-section media-feature">
          <article>
            <span>Destacado</span>
            <h2>Accesibilidad como tema público, no como excepción.</h2>
            <p>
              La participación en medios permite ordenar ideas, responder a
              coyunturas y acercar discusiones jurídicas a una audiencia más
              amplia, sin perder la dimensión humana de cada problema.
            </p>
          </article>
          <aside>
            <FiMic aria-hidden="true" />
            <p>
              Entrevistas, podcasts, notas y registros de charlas podrán
              actualizarse aquí conforme el archivo crezca.
            </p>
          </aside>
        </section>

        <section className="content-section media-archive">
          <div className="section-heading">
            <p className="section-label">Archivo</p>
            <h2>Participaciones recientes</h2>
          </div>
          <div className="media-grid">
            {mediaAppearances.map((item) => (
              <MediaCard key={item.title} item={item} />
            ))}
          </div>
        </section>
      </main>
    </Layout>
  )
}

function NotFoundPage() {
  return (
    <Layout>
      <main>
        <section className="not-found-page">
          <div className="not-found-copy">
            <p className="eyebrow">404</p>
            <h1>Esta página no existe o cambió de lugar.</h1>
            <p>
              El archivo de Ricardo está organizado por derecho, poesía,
              trayectoria y contacto. Puedes volver al inicio o escribirle
              directamente si buscabas una colaboración específica.
            </p>
            <div className="not-found-actions">
              <Link className="primary-action" to="/">
                Volver al inicio
              </Link>
              <Link className="secondary-action" to="/contacto">
                Contactar <FiArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <aside className="not-found-panel" aria-label="Rutas disponibles">
            <span>Rutas disponibles</span>
            <nav>
              <Link to="/sobre-mi">Sobre mí</Link>
              <Link to="/derecho">Derecho</Link>
              <Link to="/poesia">Poesía</Link>
              <Link to="/medios">Medios</Link>
              <Link to="/contacto">Contacto</Link>
            </nav>
          </aside>
        </section>
      </main>
    </Layout>
  )
}

function MediaCard({ item, compact = false }) {
  return (
    <article className={compact ? 'media-card media-card-compact' : 'media-card'}>
      <div>
        <span>{item.type}</span>
        <small>{item.format}</small>
      </div>
      <h3>{item.title}</h3>
      <p>{item.summary}</p>
      <footer>
        <strong>{item.outlet}</strong>
        <time>{item.date}</time>
      </footer>
    </article>
  )
}

function PublicationCard({ publication }) {
  return (
    <article className="content-card publication-card">
      <FiFileText aria-hidden="true" />
      <span>{publication.category}</span>
      <h3>{publication.title}</h3>
      <p className="publication-subtitle">{publication.subtitle}</p>
      <dl>
        <div>
          <dt>Medio</dt>
          <dd>{publication.medium}</dd>
        </div>
        <div>
          <dt>Fecha</dt>
          <dd>{publication.date}</dd>
        </div>
      </dl>
      <p>{publication.text}</p>
      <Link to={`/publicaciones/${publication.slug}`}>
        Leer artículo <FiArrowUpRight aria-hidden="true" />
      </Link>
    </article>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="brand" to="/">
          Ricardo Guerrero
        </Link>
        <p>Abogado independiente y poeta.</p>
      </div>
      <nav aria-label="Navegación secundaria">
        <Link to="/sobre-mi">Sobre mí</Link>
        <Link to="/derecho">Derecho</Link>
        <Link to="/poesia">Poesía</Link>
        <Link to="/medios">Medios</Link>
        <Link to="/contacto">Contacto</Link>
      </nav>
      <div className="footer-social" aria-label="Redes sociales">
        <a href="https://www.instagram.com/rguerrerocustodio/" aria-label="Instagram">
          <FaInstagram aria-hidden="true" />
        </a>
        <a href="https://www.facebook.com/" aria-label="Facebook">
          <FaFacebookF aria-hidden="true" />
        </a>
        <a href="https://www.tiktok.com/" aria-label="TikTok">
          <FaTiktok aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sobre-mi" element={<AboutPage />} />
        <Route path="/derecho" element={<LawPage />} />
        <Route path="/poesia" element={<PoetryPage />} />
        <Route path="/medios" element={<MediaPage />} />
        <Route path="/publicaciones/:slug" element={<ArticlePage />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
