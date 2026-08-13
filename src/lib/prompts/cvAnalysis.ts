export function buildCvAnalysisPrompt(cvText: string, language: 'fr' | 'en' = 'fr'): string {
  const languageInstruction =
    language === 'fr'
      ? 'Réponds entièrement en français.'
      : 'Respond entirely in English.'

  return `Tu es un expert en recrutement technique et en analyse de CV. Analyse le CV suivant de manière rigoureuse et professionnelle.

${languageInstruction}

CV à analyser :
"""
${cvText}
"""

Réponds UNIQUEMENT avec un objet JSON valide (pas de markdown, pas de \`\`\`json, pas de texte avant/après), respectant exactement ce schéma :

{
  "overallScore": <nombre 0-100>,
  "sections": {
    "format": { "score": <0-100>, "comment": "<commentaire court sur la mise en page, la lisibilité, la structure>" },
    "content": { "score": <0-100>, "comment": "<commentaire sur la qualité et pertinence du contenu>" },
    "keywords": { "score": <0-100>, "comment": "<commentaire sur la présence de mots-clés techniques pertinents>" },
    "experience": { "score": <0-100>, "comment": "<commentaire sur la section expérience/projets>" },
    "education": { "score": <0-100>, "comment": "<commentaire sur la section formation>" }
  },
  "strengths": ["<point fort 1>", "<point fort 2>", "..."],
  "weaknesses": ["<point faible 1>", "<point faible 2>", "..."],
  "suggestedProjects": ["<idée de projet à ajouter 1>", "..."],
  "suggestedSkills": ["<compétence à ajouter/renforcer 1>", "..."],
  "summary": "<résumé global en 2-3 phrases>"
}

Sois précis, concret et orienté action. Évite les généralités vagues.`
}