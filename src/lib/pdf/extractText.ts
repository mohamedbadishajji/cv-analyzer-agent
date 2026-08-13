import { extractText, getDocumentProxy } from 'unpdf'

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 Mo

export class CvExtractionError extends Error {
  code: 'FILE_TOO_LARGE' | 'CORRUPTED_PDF' | 'NO_TEXT_FOUND' | 'UNKNOWN'

  constructor(code: CvExtractionError['code'], message: string) {
    super(message)
    this.code = code
  }
}

export async function extractCvText(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new CvExtractionError(
      'FILE_TOO_LARGE',
      `Le fichier dépasse la taille maximale de ${MAX_FILE_SIZE_BYTES / 1024 / 1024} Mo.`
    )
  }

  const arrayBuffer = await file.arrayBuffer()
  const buffer = new Uint8Array(arrayBuffer)

  let pdf
  try {
    pdf = await getDocumentProxy(buffer)
  } catch {
    throw new CvExtractionError(
      'CORRUPTED_PDF',
      'Le fichier PDF semble corrompu ou illisible.'
    )
  }

  const { text } = await extractText(pdf, { mergePages: true })

  if (!text || text.trim().length === 0) {
    throw new CvExtractionError(
      'NO_TEXT_FOUND',
      'Impossible d\'extraire du texte de ce PDF. Le fichier est peut-être scanné (image) ou vide.'
    )
  }

  return text.trim()
}