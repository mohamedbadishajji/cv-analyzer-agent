export interface SectionScore {
  score: number
  comment: string
}

export interface CvAnalysis {
  overallScore: number
  sections: {
    format: SectionScore
    content: SectionScore
    keywords: SectionScore
    experience: SectionScore
    education: SectionScore
  }
  strengths: string[]
  weaknesses: string[]
  suggestedProjects: string[]
  suggestedSkills: string[]
  summary: string
}