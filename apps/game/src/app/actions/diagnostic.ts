export type AiDiagnosticResponse = any;

export async function getAiDiagnosticAction(_options?: any): Promise<any> {
  return {
    prescription: {
      overallScore: 82,
      criticalSubject: 'Microbiology',
      strengths: ['Clinical Chemistry', 'Hematology'],
      weaknesses: ['Microbiology'],
      recommendations: ['Review Staph and Strep gram-positive identification flowcharts'],
    },
    cooldownSeconds: 0,
  };
}
