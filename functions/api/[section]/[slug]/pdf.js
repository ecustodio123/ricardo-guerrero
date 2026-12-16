import { publicationPdf } from '../../../../server/publication-pdf.js'

export function onRequestGet(context) {
  return publicationPdf(context, context.params.section, true)
}
