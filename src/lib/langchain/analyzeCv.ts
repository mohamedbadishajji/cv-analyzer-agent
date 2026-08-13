import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { HumanMessage } from '@langchain/core/messages'
import { buildCvAnalysisPrompt } from '@/lib/prompts/cvAnalysis'
import type { CvAnalysis } from '@/types/cv'

const model = new ChatGoogleGenerativeAI({
  model: 'gemini-3.6-flash',
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  temperature: 0.3, // peu de créativité, on veut de la cohérence/précision
})

export async function analyzeCv(
  cvText: string,
  language: 'fr' | 'en' = 'fr'
): Promise<CvAnalysis> {
  const prompt = buildCvAnalysisPrompt(cvText, language)

  const response = await model.invoke([new HumanMessage(prompt)])

  const rawContent = response.content.toString()

  // Nettoyage au cas où Gemini ajoute quand même des ```json malgré la consigne
  const cleaned = rawContent
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim()

  let parsed: CvAnalysis
  try {
    parsed = JSON.parse(cleaned)
  } catch  {
    console.error('Réponse Gemini non parsable:', rawContent)
    throw new Error('L\'analyse IA a retourné un format invalide. Réessaie.')
  }

  return parsed
}