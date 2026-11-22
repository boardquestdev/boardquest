export interface ProvideExamFeedbackInput {
  questionId?: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  userAnswer: string;
}

export interface ProvideExamFeedbackOutput {
  explanation: string;
}

export async function provideExamFeedback(
  _input: ProvideExamFeedbackInput
): Promise<ProvideExamFeedbackOutput> {
  return {
    explanation: 'The correct answer is supported by standard clinical laboratory reference guides and core subject guidelines.',
  };
}
