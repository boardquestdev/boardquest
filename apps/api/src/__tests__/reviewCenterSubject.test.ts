import { ReviewCenterSubjectService, STANDARD_MEDTECH_SUBJECTS } from "../services/review-center/subject.service";
import prisma from "../services/prisma";
import { ApiError } from "../utils/apiError";

jest.mock("../services/prisma", () => ({
  __esModule: true,
  default: {
    reviewCenterSubject: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    reviewCenterAssessment: {
      groupBy: jest.fn(),
      count: jest.fn(),
    },
  },
}));

describe("ReviewCenterSubjectService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getSubjects", () => {
    it("returns standard 6 subjects when no custom subjects exist", async () => {
      (prisma.reviewCenterSubject.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.reviewCenterAssessment.groupBy as jest.Mock).mockResolvedValue([]);

      const subjects = await ReviewCenterSubjectService.getSubjects("Apex Review Center");
      expect(subjects.length).toBe(6);
      expect(subjects.map((s) => s.name)).toEqual(STANDARD_MEDTECH_SUBJECTS.map((s) => s.name));
      expect(subjects.every((s) => s.isCustom === false)).toBe(true);
    });

    it("merges custom subjects along with the 6 standard subjects", async () => {
      const mockCustom = [
        {
          id: "subj_custom_1",
          name: "Biochemistry",
          slug: "biochemistry",
          code: "BIOCHEM",
          description: "Metabolic pathways and enzymatic kinetics",
          weightPercent: 10,
          themeColor: null,
          companyName: "Apex Review Center",
          reviewCenterId: "rc_1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      (prisma.reviewCenterSubject.findMany as jest.Mock).mockResolvedValue(mockCustom);
      (prisma.reviewCenterAssessment.groupBy as jest.Mock).mockResolvedValue([
        { subject: "Biochemistry", _count: { id: 3 } },
      ]);

      const subjects = await ReviewCenterSubjectService.getSubjects("Apex Review Center", "rc_1");
      expect(subjects.length).toBe(7);

      const customSubj = subjects.find((s) => s.name === "Biochemistry");
      expect(customSubj).toBeDefined();
      expect(customSubj?.isCustom).toBe(true);
      expect(customSubj?.code).toBe("BIOCHEM");
      expect(customSubj?.assessmentCount).toBe(3);
    });
  });

  describe("createSubject", () => {
    it("prevents creating a subject with the same name as a standard board subject", async () => {
      await expect(
        ReviewCenterSubjectService.createSubject("Apex Review Center", "rc_1", {
          name: "Hematology",
        })
      ).rejects.toThrow(ApiError);
    });

    it("prevents creating duplicate custom subjects for the same company", async () => {
      (prisma.reviewCenterSubject.findFirst as jest.Mock).mockResolvedValue({
        id: "subj_1",
        name: "Biochemistry",
      });

      await expect(
        ReviewCenterSubjectService.createSubject("Apex Review Center", "rc_1", {
          name: "Biochemistry",
        })
      ).rejects.toThrow(ApiError);
    });

    it("successfully creates a new custom subject", async () => {
      (prisma.reviewCenterSubject.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.reviewCenterSubject.create as jest.Mock).mockResolvedValue({
        id: "subj_new_1",
        name: "Pharmacology",
        code: "PHARMA",
        slug: "pharmacology",
        description: "Drug interactions and toxicology",
        weightPercent: 5,
        themeColor: null,
        companyName: "Apex Review Center",
        reviewCenterId: "rc_1",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await ReviewCenterSubjectService.createSubject("Apex Review Center", "rc_1", {
        name: "Pharmacology",
        code: "PHARMA",
        description: "Drug interactions and toxicology",
        weightPercent: 5,
      });

      expect(result.id).toBe("subj_new_1");
      expect(result.name).toBe("Pharmacology");
      expect(result.slug).toBe("pharmacology");
      expect(result.isCustom).toBe(true);
    });
  });

  describe("deleteSubject", () => {
    it("blocks deletion if assessments exist under this subject", async () => {
      (prisma.reviewCenterSubject.findUnique as jest.Mock).mockResolvedValue({
        id: "subj_1",
        name: "Molecular Biology",
        companyName: "Apex Review Center",
      });
      (prisma.reviewCenterAssessment.count as jest.Mock).mockResolvedValue(2);

      await expect(
        ReviewCenterSubjectService.deleteSubject("Apex Review Center", null, "subj_1")
      ).rejects.toThrow(/Cannot delete/);
    });

    it("allows deletion when no assessments are attached", async () => {
      (prisma.reviewCenterSubject.findUnique as jest.Mock).mockResolvedValue({
        id: "subj_1",
        name: "Molecular Biology",
        companyName: "Apex Review Center",
      });
      (prisma.reviewCenterAssessment.count as jest.Mock).mockResolvedValue(0);
      (prisma.reviewCenterSubject.delete as jest.Mock).mockResolvedValue({ id: "subj_1" });

      const res = await ReviewCenterSubjectService.deleteSubject("Apex Review Center", null, "subj_1");
      expect(res.deletedId).toBe("subj_1");
    });
  });
});

