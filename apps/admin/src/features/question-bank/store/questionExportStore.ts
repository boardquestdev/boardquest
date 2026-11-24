import { create } from "zustand";

export interface QuestionExportState {
  // Document format options
  mode: "comprehensive" | "exam_only" | "exam_with_key";
  includeExplanations: boolean;
  includeMetadata: boolean;

  // Filter dropdown values
  filterType: string;
  filterSubject: string;
  filterTopic: string;
  filterDifficulty: string;
  filterAuthor: string;

  // Progress indicators
  isPrinting: boolean;

  // Actions
  setMode: (mode: "comprehensive" | "exam_only" | "exam_with_key") => void;
  setIncludeExplanations: (include: boolean) => void;
  setIncludeMetadata: (include: boolean) => void;
  setFilterType: (type: string) => void;
  setFilterSubject: (subject: string) => void;
  setFilterTopic: (topic: string) => void;
  setFilterDifficulty: (difficulty: string) => void;
  setFilterAuthor: (author: string) => void;
  setIsPrinting: (isPrinting: boolean) => void;
  resetFilters: () => void;
}

export const useQuestionExportStore = create<QuestionExportState>((set) => ({
  mode: "comprehensive",
  includeExplanations: true,
  includeMetadata: true,

  filterType: "ALL",
  filterSubject: "ALL",
  filterTopic: "ALL",
  filterDifficulty: "ALL",
  filterAuthor: "ALL",

  isPrinting: false,

  setMode: (mode) => set({ mode }),
  setIncludeExplanations: (includeExplanations) => set({ includeExplanations }),
  setIncludeMetadata: (includeMetadata) => set({ includeMetadata }),
  setFilterType: (filterType) => set({ filterType }),
  setFilterSubject: (filterSubject) => set({ filterSubject, filterTopic: "ALL" }),
  setFilterTopic: (filterTopic) => set({ filterTopic }),
  setFilterDifficulty: (filterDifficulty) => set({ filterDifficulty }),
  setFilterAuthor: (filterAuthor) => set({ filterAuthor }),
  setIsPrinting: (isPrinting) => set({ isPrinting }),
  resetFilters: () =>
    set({
      filterType: "ALL",
      filterSubject: "ALL",
      filterTopic: "ALL",
      filterDifficulty: "ALL",
      filterAuthor: "ALL",
    }),
}));

export default useQuestionExportStore;
