import type { ModalQuestionType } from "../CreateQuestionModal";
export type { ModalQuestionType };

export interface StagedOptionItem {
  id: string;
  text: string;
  imageUrl?: string;
  isCorrect: boolean;
}

export interface StagedQuestion {
  id: string;
  question: string;
  imageUrl?: string;
  questionType: ModalQuestionType;
  type: string; // "MCQ" | "SHORT_ANSWER" | "TRUE_FALSE"
  categoryId: string;
  categoryName?: string;
  subject?: string;
  subjectId?: string;
  topic: string;
  difficulty: string; // "EASY" | "MEDIUM" | "HARD"
  cognitiveLevel?: string;
  correctAnswer: string;
  choices: string[];
  choiceImages?: string[];
  options?: StagedOptionItem[];
  textCorrectAnswer?: string;
  feedback?: string;
  description?: string;
  isCaseStudy?: boolean;
}

export interface AddQuestionsDialogProps {
  open: boolean;
  onClose: () => void;
  defaultCategoryId?: string;
  defaultCategoryName?: string;
  defaultIsCaseStudy?: boolean;
  onSuccess?: () => void;
}
export type AddQuestionsSheetProps = AddQuestionsDialogProps;

export interface AddQuestionsDialogHeaderProps {
  stagedCount: number;
  categoryName?: string;
  showFileImport: boolean;
  onToggleFileImport: () => void;
  onClose: () => void;
}
export type AddQuestionsSheetHeaderProps = AddQuestionsDialogHeaderProps;

export interface AddQuestionsRowsListProps {
  questions: StagedQuestion[];
  categoryName?: string;
  onAddQuestion: () => void;
  onEditQuestion: (question: StagedQuestion) => void;
  onDeleteQuestion: (id: string) => void;
  onReorderQuestions?: (questions: StagedQuestion[]) => void;
  onSwitchToFileImport: () => void;
}

export interface AddQuestionsFileImportDropzoneProps {
  categoryId?: string;
  isExtracting: boolean;
  onImportQuestions: (parsedQuestions: StagedQuestion[]) => void;
  onManualEntry: () => void;
}

export interface AddQuestionsDialogFooterProps {
  showFileImport: boolean;
  isPending: boolean;
  isSavingDraft?: boolean;
  stagedCount: number;
  onClose: () => void;
  onSaveDraft: () => void;
  onUploadAll: () => void;
  onAddAnother?: () => void;
}
export type AddQuestionsSheetFooterProps = AddQuestionsDialogFooterProps;
