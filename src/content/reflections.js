import { name } from './profile.js'

/**
 * @typedef {string | {text: string, href?: string, emphasis?: 'italic' | 'strong'}} InlineText
 * @typedef {{type: 'paragraph', parts: InlineText[]} |
 *   {type: 'heading', level: 2 | 3, parts: InlineText[]} |
 *   {type: 'list', ordered?: boolean, items: InlineText[][]}} ReflectionBlock
 * @typedef {{slug: string, publicationSlug?: string, title: string, description: string, author: string,
 *   date?: string, categories: string[], status: 'draft' | 'published',
 *   socialImage: null | {src: string, alt: string, width: number, height: number, type: string},
 *   content: ReflectionBlock[]}} Reflection
 */

/** @type {Reflection[]} */
export const reflections = [
  {
    slug: 'el-derecho-tambien-se-mide-en-puertas-abiertas',
    publicationSlug: 'reflexion-1',
    title: 'El derecho también se mide en puertas abiertas',
    description: 'Sobre la distancia entre reconocer un derecho y garantizar las condiciones para ejercerlo.',
    author: name,
    categories: [],
    socialImage: {
      src: '/reflexiones/portadas/el-derecho-tambien-se-mide-en-puertas-abiertas.jpg',
      alt: 'Portada editorial de El derecho también se mide en puertas abiertas',
      width: 1200,
      height: 630,
      type: 'image/jpeg',
    },
    content: [
      { type: 'paragraph', parts: ["Una puerta cerrada no siempre tiene una llave. A veces tiene un escalón, un procedimiento incomprensible, un formulario inaccesible o una decisión administrativa que no ha considerado a todas las personas."] },
      { type: 'paragraph', parts: ["No todas las barreras tienen la misma forma."] },
      { type: 'paragraph', parts: ["Desde el derecho, estamos acostumbrados a examinar la validez de las normas, la competencia de las autoridades y la motivación de las decisiones públicas. Todos estos elementos son fundamentales. Sin embargo, existe otra pregunta que merece ocupar un lugar central: ¿qué posibilidades reales tienen las personas de ejercer los derechos que les reconocemos?"] },
      { type: 'paragraph', parts: ["La distancia entre reconocer un derecho y garantizar su ejercicio puede ser considerable."] },
      { type: 'paragraph', parts: ["Una institución puede declarar su compromiso con la igualdad y, al mismo tiempo, mantener barreras que impiden la participación de determinadas personas. Puede organizar espacios de diálogo público sin considerar quiénes podrán acceder a ellos. Puede digitalizar sus servicios sin preguntarse quiénes quedarán fuera."] },
      { type: 'paragraph', parts: ["No siempre existe una voluntad deliberada de excluir. Muchas veces, la exclusión comienza en aquello que nadie se detuvo a considerar."] },
      { type: 'heading', level: 2, parts: ["La inclusión no es una concesión"] },
      { type: 'paragraph', parts: ["Como abogado y como persona con discapacidad, he tenido la oportunidad de observar esa distancia desde dos perspectivas que inevitablemente se encuentran."] },
      { type: 'paragraph', parts: ["La experiencia cotidiana permite advertir aquello que el análisis estrictamente normativo puede pasar por alto: el tiempo adicional, la necesidad de recurrir a terceros, la pérdida de autonomía y las pequeñas renuncias que acompañan a un entorno que no ha sido pensado para todas las personas."] },
      { type: 'paragraph', parts: ["El problema no reside únicamente en la existencia de una barrera, sino también en la naturalidad con la que aprendemos a convivir con ella."] },
      { type: 'paragraph', parts: ["Por eso, la accesibilidad no debería entenderse como un gesto de buena voluntad. Tampoco como una atención excepcional que depende de la sensibilidad de quien toma una decisión. Es una condición para el ejercicio de derechos en igualdad."] },
      { type: 'heading', level: 2, parts: ["Administrar también es incluir"] },
      { type: 'paragraph', parts: ["Cada decisión pública revela, de alguna manera, a quiénes hemos tenido presentes al adoptarla."] },
      { type: 'paragraph', parts: ["La elección de un auditorio, el diseño de una plataforma digital, la organización de un procedimiento o la atención de una solicitud son decisiones que pueden ampliar o restringir las posibilidades de participación."] },
      { type: 'paragraph', parts: ["La gestión pública tiene, en ese sentido, una dimensión que trasciende el cumplimiento formal de sus obligaciones: su capacidad para reconocer la diversidad de las personas a las que sirve."] },
      { type: 'paragraph', parts: ["No basta con preguntarnos si una decisión es jurídicamente válida. También debemos preguntarnos qué produce, a quién beneficia y a quién puede dejar fuera."] },
      { type: 'heading', level: 2, parts: ["Una ciudadanía sin excepciones"] },
      { type: 'paragraph', parts: ["La ciudadanía pierde parte de su significado cuando algunas personas necesitan solicitar, una y otra vez, las condiciones necesarias para ejercer los mismos derechos que las demás."] },
      { type: 'paragraph', parts: ["Construir instituciones inclusivas exige cambiar esa lógica. Supone dejar de considerar la diversidad humana como una circunstancia excepcional y comenzar a reconocerla como parte de la realidad sobre la que se construyen las decisiones públicas."] },
      { type: 'paragraph', parts: ["Quizá una de las formas más concretas de evaluar nuestras instituciones sea observar lo que sucede cuando una persona intenta acceder a ellas."] },
      { type: 'paragraph', parts: ["Si puede ingresar. Si puede comprender. Si puede participar. Si puede decidir sin depender innecesariamente de otros."] },
      { type: 'paragraph', parts: ["Porque el derecho no solo se mide en las normas que aprobamos ni en las garantías que proclamamos."] },
      { type: 'paragraph', parts: [{ text: "También se mide en las puertas que somos capaces de abrir.", emphasis: 'strong' }] },
    ],
    status: 'published',
  },
]
