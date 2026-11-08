import prisma from "../prisma";
import { ApiError } from "../../utils/apiError";

export interface SubjectItem {
  id?: string;
  name: string;
  slug: string;
  weightPercent: number;
  description: string;
  code: string;
  themeColor: string;
  isCustom: boolean;
  companyName?: string;
  reviewCenterId?: string | null;
  assessmentCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export const STANDARD_MEDTECH_SUBJECTS: SubjectItem[] = [
  {
    name: "Clinical Chemistry",
    slug: "clinical-chemistry",
    weightPercent: 20,
    description: "Analytic methods, toxicology, organ function panels & clinical enzymology.",
    code: "CC",
    themeColor: "from-blue-500/10 to-indigo-500/10 text-blue-600 border-blue-200 dark:border-blue-800",
    isCustom: false,
  },
  {
    name: "Microbiology & Parasitology",
    slug: "microbiology-parasitology",
    weightPercent: 20,
    description: "Bacteriology, virology, mycology, parasitology & antimicrobial susceptibility.",
    code: "MICRO",
    themeColor: "from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-800",
    isCustom: false,
  },
  {
    name: "Hematology",
    slug: "hematology",
    weightPercent: 20,
    description: "RBC & WBC morphology, coagulopathies, hemostasis, automated counters & bone marrow.",
    code: "HEMA",
    themeColor: "from-rose-500/10 to-red-500/10 text-rose-600 border-rose-200 dark:border-rose-800",
    isCustom: false,
  },
  {
    name: "Immunology & Serology and Immunohematology",
    slug: "immunology-serology",
    weightPercent: 20,
    description: "Serological assays, blood banking, ABO/Rh typing, compatibility testing & immunology.",
    code: "IS-IH",
    themeColor: "from-violet-500/10 to-purple-500/10 text-violet-600 border-violet-200 dark:border-violet-800",
    isCustom: false,
  },
  {
    name: "Clinical Microscopy & Parasitology",
    slug: "clinical-microscopy",
    weightPercent: 10,
    description: "Urinalysis, body fluids analysis, stool examination & microscopic sediments.",
    code: "CM",
    themeColor: "from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-200 dark:border-amber-800",
    isCustom: false,
  },
  {
    name: "Histopathology and Medtech Laws",
    slug: "histopathology-medtech-laws",
    weightPercent: 10,
    description: "Tissue processing, staining techniques, Bioethics, RA 5527 & MedTech board jurisprudence.",
    code: "HISTO-LAW",
    themeColor: "from-cyan-500/10 to-sky-500/10 text-cyan-600 border-cyan-200 dark:border-cyan-800",
    isCustom: false,
  },
];

export function generateSubjectSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export class ReviewCenterSubjectService {
  /**
   * Get all subjects for a Review Center (6 standard MTLE subjects + custom subjects)
   */
  static async getSubjects(companyName?: string, reviewCenterId?: string | null): Promise<SubjectItem[]> {
    // 1. Fetch custom subjects created for this company / review center
    const whereClause: any = {};
    if (reviewCenterId) {
      whereClause.OR = [
        { reviewCenterId },
        companyName ? { companyName } : { reviewCenterId },
      ];
    } else if (companyName) {
      whereClause.companyName = companyName;
    }

    const customSubjects = (whereClause.OR || whereClause.companyName)
      ? await prisma.reviewCenterSubject.findMany({
          where: whereClause,
          orderBy: { createdAt: "asc" },
        })
      : [];

    // 2. Fetch assessment counts by subject for this tenant to decorate each subject
    const assessmentCounts = (whereClause.OR || whereClause.companyName)
      ? await prisma.reviewCenterAssessment.groupBy({
          by: ["subject"],
          where: whereClause,
          _count: { id: true },
        })
      : [];

    const countsMap = new Map<string, number>();
    for (const item of assessmentCounts) {
      countsMap.set(item.subject.toLowerCase(), item._count.id);
    }

    // Standard subjects decorated with assessment count
    const standardWithCounts: SubjectItem[] = STANDARD_MEDTECH_SUBJECTS.map((std) => ({
      ...std,
      assessmentCount: countsMap.get(std.name.toLowerCase()) || 0,
    }));

    // Custom subjects converted to SubjectItem
    const customWithCounts: SubjectItem[] = customSubjects.map((cs) => ({
      id: cs.id,
      name: cs.name,
      slug: cs.slug,
      weightPercent: cs.weightPercent ?? 0,
      description: cs.description || "",
      code: cs.code || cs.name.slice(0, 4).toUpperCase(),
      themeColor:
        cs.themeColor ||
        "from-indigo-500/10 to-purple-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-800",
      isCustom: true,
      companyName: cs.companyName,
      reviewCenterId: cs.reviewCenterId,
      assessmentCount: countsMap.get(cs.name.toLowerCase()) || 0,
      createdAt: cs.createdAt,
      updatedAt: cs.updatedAt,
    }));

    // Also check if any assessments were created with custom names not yet in ReviewCenterSubject
    const knownSubjectNames = new Set([
      ...STANDARD_MEDTECH_SUBJECTS.map((s) => s.name.toLowerCase()),
      ...customSubjects.map((s) => s.name.toLowerCase()),
    ]);

    const discoveredSubjects: SubjectItem[] = [];
    for (const item of assessmentCounts) {
      if (!knownSubjectNames.has(item.subject.toLowerCase())) {
        discoveredSubjects.push({
          name: item.subject,
          slug: generateSubjectSlug(item.subject),
          weightPercent: 0,
          description: "Institutional subject detected from recorded assessments.",
          code: item.subject.slice(0, 4).toUpperCase(),
          themeColor: "from-slate-500/10 to-zinc-500/10 text-slate-600 border-slate-200 dark:border-slate-800",
          isCustom: true,
          companyName,
          reviewCenterId,
          assessmentCount: item._count.id,
        });
        knownSubjectNames.add(item.subject.toLowerCase());
      }
    }

    return [...standardWithCounts, ...customWithCounts, ...discoveredSubjects];
  }

  /**
   * Create a new custom subject for a review center
   */
  static async createSubject(
    companyName: string,
    reviewCenterId: string | null,
    data: {
      name: string;
      code?: string;
      description?: string;
      weightPercent?: number;
      themeColor?: string;
    }
  ): Promise<SubjectItem> {
    if (!companyName) {
      throw new ApiError(400, "Company name is required to associate custom subject.");
    }

    const trimmedName = data.name?.trim();
    if (!trimmedName) {
      throw new ApiError(400, "Subject name is required.");
    }

    // Check if name conflicts with standard subjects
    const isStandard = STANDARD_MEDTECH_SUBJECTS.some(
      (s) => s.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (isStandard) {
      throw new ApiError(400, `"${trimmedName}" is already an official standard MTLE board subject.`);
    }

    // Check if already created for this review center
    const existing = await prisma.reviewCenterSubject.findFirst({
      where: {
        companyName,
        name: { equals: trimmedName, mode: "insensitive" },
      },
    });

    if (existing) {
      throw new ApiError(409, `A subject named "${trimmedName}" already exists for this review center.`);
    }

    const slug = generateSubjectSlug(trimmedName);
    const code = data.code?.trim().toUpperCase() || trimmedName.slice(0, 4).toUpperCase();
    const weightPercent = data.weightPercent !== undefined ? Number(data.weightPercent) : 0;

    const created = await prisma.reviewCenterSubject.create({
      data: {
        companyName,
        reviewCenterId: reviewCenterId || undefined,
        name: trimmedName,
        code,
        slug,
        description: data.description?.trim() || null,
        weightPercent,
        themeColor: data.themeColor || null,
        isCustom: true,
      },
    });

    return {
      id: created.id,
      name: created.name,
      slug: created.slug,
      weightPercent: created.weightPercent ?? 0,
      description: created.description || "",
      code: created.code || code,
      themeColor:
        created.themeColor ||
        "from-indigo-500/10 to-purple-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-800",
      isCustom: true,
      companyName: created.companyName,
      reviewCenterId: created.reviewCenterId,
      assessmentCount: 0,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
  }

  /**
   * Update an existing custom subject
   */
  static async updateSubject(
    companyName: string,
    reviewCenterId: string | null,
    subjectId: string,
    data: {
      name?: string;
      code?: string;
      description?: string;
      weightPercent?: number;
      themeColor?: string;
    }
  ): Promise<SubjectItem> {
    const existing = await prisma.reviewCenterSubject.findUnique({
      where: { id: subjectId },
    });

    if (!existing) {
      throw new ApiError(404, "Custom subject not found.");
    }

    if (existing.companyName !== companyName && (!reviewCenterId || existing.reviewCenterId !== reviewCenterId)) {
      throw new ApiError(403, "Access denied. You do not own this subject.");
    }

    const updateData: any = {};
    if (data.name !== undefined) {
      const trimmed = data.name.trim();
      if (!trimmed) throw new ApiError(400, "Subject name cannot be empty.");
      updateData.name = trimmed;
      updateData.slug = generateSubjectSlug(trimmed);
    }
    if (data.code !== undefined) {
      updateData.code = data.code.trim().toUpperCase();
    }
    if (data.description !== undefined) {
      updateData.description = data.description.trim() || null;
    }
    if (data.weightPercent !== undefined) {
      updateData.weightPercent = Number(data.weightPercent);
    }
    if (data.themeColor !== undefined) {
      updateData.themeColor = data.themeColor;
    }

    const updated = await prisma.reviewCenterSubject.update({
      where: { id: subjectId },
      data: updateData,
    });

    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      weightPercent: updated.weightPercent ?? 0,
      description: updated.description || "",
      code: updated.code || updated.name.slice(0, 4).toUpperCase(),
      themeColor:
        updated.themeColor ||
        "from-indigo-500/10 to-purple-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-800",
      isCustom: true,
      companyName: updated.companyName,
      reviewCenterId: updated.reviewCenterId,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }

  /**
   * Delete a custom subject
   */
  static async deleteSubject(
    companyName: string,
    reviewCenterId: string | null,
    subjectId: string
  ): Promise<{ message: string; deletedId: string }> {
    const existing = await prisma.reviewCenterSubject.findUnique({
      where: { id: subjectId },
    });

    if (!existing) {
      throw new ApiError(404, "Custom subject not found.");
    }

    if (existing.companyName !== companyName && (!reviewCenterId || existing.reviewCenterId !== reviewCenterId)) {
      throw new ApiError(403, "Access denied. You do not own this subject.");
    }

    // Guard: Prevent deletion if assessments exist for this subject
    const assessmentCount = await prisma.reviewCenterAssessment.count({
      where: {
        subject: existing.name,
        companyName,
      },
    });

    if (assessmentCount > 0) {
      throw new ApiError(
        400,
        `Cannot delete "${existing.name}" because ${assessmentCount} assessment(s) are currently recorded under it. Please remove or reassign those assessments first.`
      );
    }

    await prisma.reviewCenterSubject.delete({
      where: { id: subjectId },
    });

    return {
      message: `Subject "${existing.name}" deleted successfully.`,
      deletedId: subjectId,
    };
  }
}

