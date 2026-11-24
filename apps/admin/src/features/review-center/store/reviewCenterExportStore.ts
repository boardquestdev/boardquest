import { create } from "zustand";

export interface ReviewCenterExportState {
  // Document format options
  mode: "comprehensive" | "attendance_roster" | "game_status";
  includeGameStats: boolean;
  includeSchoolYear: boolean;

  // Filter dropdown values
  filterSchoolYear: string;
  filterGameStatus: string;
  filterEnrollmentStatus: string;

  // Progress indicators
  isPrinting: boolean;
  isExportingExcel: boolean;

  // Actions
  setMode: (mode: "comprehensive" | "attendance_roster" | "game_status") => void;
  setIncludeGameStats: (include: boolean) => void;
  setIncludeSchoolYear: (include: boolean) => void;
  setFilterSchoolYear: (sy: string) => void;
  setFilterGameStatus: (status: string) => void;
  setFilterEnrollmentStatus: (status: string) => void;
  setIsPrinting: (isPrinting: boolean) => void;
  setIsExportingExcel: (isExportingExcel: boolean) => void;
  resetFilters: () => void;
}

export const useReviewCenterExportStore = create<ReviewCenterExportState>((set) => ({
  mode: "comprehensive",
  includeGameStats: true,
  includeSchoolYear: true,

  filterSchoolYear: "ALL",
  filterGameStatus: "ALL",
  filterEnrollmentStatus: "ALL",

  isPrinting: false,
  isExportingExcel: false,

  setMode: (mode) => set({ mode }),
  setIncludeGameStats: (includeGameStats) => set({ includeGameStats }),
  setIncludeSchoolYear: (includeSchoolYear) => set({ includeSchoolYear }),
  setFilterSchoolYear: (filterSchoolYear) => set({ filterSchoolYear }),
  setFilterGameStatus: (filterGameStatus) => set({ filterGameStatus }),
  setFilterEnrollmentStatus: (filterEnrollmentStatus) => set({ filterEnrollmentStatus }),
  setIsPrinting: (isPrinting) => set({ isPrinting }),
  setIsExportingExcel: (isExportingExcel) => set({ isExportingExcel }),
  resetFilters: () =>
    set({
      filterSchoolYear: "ALL",
      filterGameStatus: "ALL",
      filterEnrollmentStatus: "ALL",
    }),
}));

export default useReviewCenterExportStore;
