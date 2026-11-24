import { create } from "zustand";

export interface StudentExportState {
  // Format options
  mode: "comprehensive" | "roster_only" | "at_risk";
  includeMetrics: boolean;
  includeContactInfo: boolean;

  // Filter values
  filterStanding: string;
  filterPace: string;
  filterEngagement: string;
  filterGuidance: string;
  filterLocation: string;

  // Export progress indicators
  isPrinting: boolean;
  isExportingExcel: boolean;

  // Actions
  setMode: (mode: "comprehensive" | "roster_only" | "at_risk") => void;
  setIncludeMetrics: (include: boolean) => void;
  setIncludeContactInfo: (include: boolean) => void;
  setFilterStanding: (standing: string) => void;
  setFilterPace: (pace: string) => void;
  setFilterEngagement: (engagement: string) => void;
  setFilterGuidance: (guidance: string) => void;
  setFilterLocation: (location: string) => void;
  setIsPrinting: (isPrinting: boolean) => void;
  setIsExportingExcel: (isExportingExcel: boolean) => void;
  resetFilters: () => void;
}

export const useStudentExportStore = create<StudentExportState>((set) => ({
  mode: "comprehensive",
  includeMetrics: true,
  includeContactInfo: true,

  filterStanding: "ALL",
  filterPace: "ALL",
  filterEngagement: "ALL",
  filterGuidance: "ALL",
  filterLocation: "ALL",

  isPrinting: false,
  isExportingExcel: false,

  setMode: (mode) => set({ mode }),
  setIncludeMetrics: (includeMetrics) => set({ includeMetrics }),
  setIncludeContactInfo: (includeContactInfo) => set({ includeContactInfo }),
  setFilterStanding: (filterStanding) => set({ filterStanding }),
  setFilterPace: (filterPace) => set({ filterPace }),
  setFilterEngagement: (filterEngagement) => set({ filterEngagement }),
  setFilterGuidance: (filterGuidance) => set({ filterGuidance }),
  setFilterLocation: (filterLocation) => set({ filterLocation }),
  setIsPrinting: (isPrinting) => set({ isPrinting }),
  setIsExportingExcel: (isExportingExcel) => set({ isExportingExcel }),
  resetFilters: () =>
    set({
      filterStanding: "ALL",
      filterPace: "ALL",
      filterEngagement: "ALL",
      filterGuidance: "ALL",
      filterLocation: "ALL",
    }),
}));
