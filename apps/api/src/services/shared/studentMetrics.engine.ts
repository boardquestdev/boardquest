import prisma from "../prisma";

// ══════════════════════════════════════════════════════════════════════════════
// Canonical Constants & Domain Normalization
// ══════════════════════════════════════════════════════════════════════════════

export const OFFICIAL_DISCIPLINES = [
  "Clinical Chemistry",
  "Microbiology",
  "Hematology",
  "Immunology & Serology and Immunohematology",
  "Clinical Microscopy & Parasitology",
  "Histopathology and Medtech Laws",
] as const;

export const CANONICAL_BOARD_WEIGHTS: Record<string, number> = {
  "Clinical Chemistry": 20,
  "Microbiology": 20,
  "Hematology": 20,
  "Immunology & Serology and Immunohematology": 20,
  "Clinical Microscopy & Parasitology": 10,
  "Histopathology and Medtech Laws": 10,
};

export const RADAR_LABELS: Record<string, string> = {
  "Clinical Chemistry": "Chemistry",
  "Hematology": "Hematology",
  "Microbiology": "Microbiology",
  "Microbiology & Parasitology": "Microbiology",
  "Immunology & Serology and Immunohematology": "Immunochem",
  "Immunology & Serology": "Immunochem",
  "Clinical Microscopy & Parasitology": "Microscopy",
  "Clinical Microscopy": "Microscopy",
  "Histopathology & MT Laws": "Histopath",
  "Histopathology and Medtech Laws": "Histopath",
};

export const CANONICAL_TOPICS_BY_SUBJECT: Record<string, string[]> = {
  "Clinical Chemistry": [
    "Lipids and Lipoproteins",
    "Carbohydrate Metabolism",
    "Liver Function",
    "Enzymology & Cardiac Markers",
    "Renal Function & Non-Protein Nitrogens",
    "Electrolytes and Blood Gases",
    "Clinical Endocrinology & Toxicology",
  ],
  "Microbiology": [
    "Gram-Negative Cocci",
    "Mycology",
    "Bacterial Morphology and Staining",
    "Antimicrobial Susceptibility Testing",
    "Enterobacteriaceae & Non-Fermenters",
    "Mycobacteria & Acid-Fast Bacilli",
    "Virology & Nosocomial Infections",
  ],
  "Hematology": [
    "Complete Blood Count & Automation",
    "Erythropoiesis & Anemias",
    "Leukopoiesis & Leukemias",
    "Coagulation & Hemostasis",
    "Hemoglobinopathies",
    "Bone Marrow Evaluation",
  ],
  "Immunology & Serology and Immunohematology": [
    "Blood Group Systems (ABO/Rh)",
    "Crossmatching & Compatibility Testing",
    "Antigen-Antibody Reactions & Complement",
    "Autoimmune Diseases & Hypersensitivity",
    "Viral Hepatitis & Serology",
    "Transfusion Reactions & Component Therapy",
  ],
  "Clinical Microscopy & Parasitology": [
    "Physical & Chemical Urinalysis",
    "Microscopic Examination of Urine Sediment",
    "Intestinal Nematodes & Trematodes",
    "Protozoa & Malaria Identification",
    "Body Fluids Analysis (CSF, Synovial, Semen)",
  ],
  "Histopathology and Medtech Laws": [
    "Fixation, Processing & Microtomy",
    "Routine & Special Staining (H&E)",
    "RA 5527 (Medical Technology Act)",
    "Laboratory Safety & Quality Assurance",
    "Autopsy & Exfoliative Cytology",
  ],
};

/**
 * Normalizes any subject name variant into its canonical BoardQuest discipline name.
 * Checks Immunohematology before Hematology (because "immunohematology" contains "hematology")
 * and Clinical Microscopy before Microbiology.
 */
export function normalizeSubjectDomain(name?: string | null): string {
  if (!name) return "";
  const lower = name.trim().toLowerCase();
  if (
    lower.includes("immuno") ||
    lower.includes("serolog") ||
    lower.includes("blood bank")
  ) {
    return "Immunology & Serology and Immunohematology";
  }
  if (lower.includes("hemat")) {
    return "Hematology";
  }
  if (
    lower.includes("microscop") ||
    lower.includes("parasit") ||
    lower.includes("urinalysis")
  ) {
    return "Clinical Microscopy & Parasitology";
  }
  if (lower.includes("microb") || lower.includes("bacteriolog")) {
    return "Microbiology";
  }
  if (lower.includes("chem")) {
    return "Clinical Chemistry";
  }
  if (
    lower.includes("histo") ||
    lower.includes("law") ||
    lower.includes("mtl")
  ) {
    return "Histopathology and Medtech Laws";
  }
  return name.trim();
}

export function matchSubjectNames(
  s1?: string | null,
  s2?: string | null
): boolean {
  if (!s1 || !s2) return false;
  const n1 = normalizeSubjectDomain(s1).toLowerCase();
  const n2 = normalizeSubjectDomain(s2).toLowerCase();
  return Boolean(n1 && n2 && n1 === n2);
}

/**
 * PRC Licensure Examination (MTLE) Volume Benchmark:
 * - Major Disciplines (20% Weight): Capped at 300 questions
 * - Minor Disciplines (10% Weight): Capped at 150 questions
 * - Dynamically adapts to min(availableQuestionsCount, cap) when available > 0
 */
export function getSubjectVolumeBenchmark(
  subject: string,
  availableQuestionsCount?: number
): number {
  const clean = subject ? normalizeSubjectDomain(subject).toLowerCase() : "";
  const prcCap =
    clean.includes("microscopy") ||
    clean.includes("parasit") ||
    clean.includes("histopath") ||
    clean.includes("law")
      ? 150
      : 300;

  if (typeof availableQuestionsCount === "number" && availableQuestionsCount > 0) {
    return Math.min(availableQuestionsCount, prcCap);
  }
  return prcCap;
}

// ══════════════════════════════════════════════════════════════════════════════
// Name, Initials, XP, Level, Rank & Combat Attributes
// ══════════════════════════════════════════════════════════════════════════════

export function resolveNameAndInitials(user: {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}): {
  name: string;
  firstName: string;
  lastName: string;
  initials: string;
} {
  const rawName = (user.name || "").trim();
  const explicitFirst = (user.firstName || "").trim();
  const explicitLast = (user.lastName || "").trim();

  const words = rawName ? rawName.split(/\s+/).filter(Boolean) : [];

  const firstName =
    explicitFirst ||
    (words.length > 1
      ? words.slice(0, -1).join(" ")
      : words[0] || (user.email ? user.email.split("@")[0] : ""));
  const lastName =
    explicitLast || (words.length > 1 ? words[words.length - 1] : "");

  const displayName =
    rawName || `${firstName} ${lastName}`.trim() || "Aspirant";

  let initials = "BQ";
  if (explicitFirst && explicitLast) {
    initials = `${explicitFirst[0]}${explicitLast[0]}`.toUpperCase();
  } else if (words.length >= 2) {
    initials = `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  } else if (firstName) {
    initials = firstName.slice(0, 2).toUpperCase();
  }

  return {
    name: displayName,
    firstName,
    lastName,
    initials,
  };
}

export function getLevelFromXp(xp: number): number {
  const safeXp = Math.max(0, Number(xp) || 0);
  return Math.floor(Math.sqrt(safeXp / 100)) + 1;
}

export function getXpRequiredForLevel(level: number): number {
  const safeLevel = Math.max(1, Number(level) || 1);
  return Math.pow(safeLevel - 1, 2) * 100;
}

export function getLevelProgress(xp: number): {
  currentLevel: number;
  currentLevelXp: number;
  xpForNextLevel: number;
  percentage: number;
} {
  const safeXp = Math.max(0, Number(xp) || 0);
  const currentLevel = getLevelFromXp(safeXp);
  const xpForCurrentLevel = getXpRequiredForLevel(currentLevel);
  const xpForNextLevelTotal = getXpRequiredForLevel(currentLevel + 1);

  const currentLevelXp = safeXp - xpForCurrentLevel;
  const xpForNextLevel = Math.max(1, xpForNextLevelTotal - xpForCurrentLevel);
  const percentage = Math.min(
    100,
    Math.max(0, (currentLevelXp / xpForNextLevel) * 100)
  );

  return {
    currentLevel,
    currentLevelXp,
    xpForNextLevel,
    percentage,
  };
}

export function getStreakMultiplier(streak: number): {
  multiplier: number;
  bonusPct: number;
  bonusDamageFactor: number;
} {
  const s = Math.max(0, Number(streak) || 0);
  if (s >= 30) {
    return { multiplier: 1.5, bonusPct: 50, bonusDamageFactor: 0.2 };
  }
  if (s >= 14) {
    return { multiplier: 1.3, bonusPct: 30, bonusDamageFactor: 0.15 };
  }
  if (s >= 7) {
    return { multiplier: 1.15, bonusPct: 15, bonusDamageFactor: 0.1 };
  }
  if (s >= 3) {
    return { multiplier: 1.05, bonusPct: 5, bonusDamageFactor: 0.05 };
  }
  return { multiplier: 1.0, bonusPct: 0, bonusDamageFactor: 0 };
}

export function getRankTitle(level: number, rankTiers?: any[]): string {
  const safeLevel = Math.max(1, Number(level) || 1);
  if (Array.isArray(rankTiers) && rankTiers.length > 0) {
    const matchingTier = [...rankTiers]
      .filter(
        (t) =>
          t.isActive !== false &&
          safeLevel >= (t.minLevel || 1) &&
          (t.maxLevel == null || safeLevel <= t.maxLevel)
      )
      .sort((a, b) => (b.minLevel || 0) - (a.minLevel || 0))[0];
    if (matchingTier) {
      return matchingTier.title || matchingTier.name || "Aspirant";
    }
  }

  if (safeLevel < 10) return "Apprentice Technician";
  if (safeLevel < 25) return "Adept Analyst";
  if (safeLevel < 50) return "Senior Scientist";
  return "Grandmaster Pathologist";
}

export const REAGENT_LEVEL_REQUIREMENTS: Record<
  string,
  { requiredLevel: number; requiredXp: number }
> = {
  erlenmeyer_shield: { requiredLevel: 1, requiredXp: 0 },
  buffered_saline: { requiredLevel: 1, requiredXp: 0 },
  pipette_clarity: { requiredLevel: 2, requiredXp: 100 },
  immersion_oil: { requiredLevel: 3, requiredXp: 400 },
  spectrophotometer_prism: { requiredLevel: 4, requiredXp: 900 },
  blood_agar_plate: { requiredLevel: 5, requiredXp: 1600 },
  heparin_tube: { requiredLevel: 6, requiredXp: 2500 },
};

export interface PlayerCombatStats {
  maxHp: number;
  baseDamage: number;
  bonusDamage: number;
  totalDamage: number;
  defense: number;
  critRate: number;
  multiplier: number;
  equippedItemId: string | null;
  equippedItemName: string;
  equippedItemBuff: string;
  equippedItemIcon: string;
  equippedItemImageUrl?: string;
}

/**
 * Exact parity with boardquest-game/src/lib/game-logic.ts calculatePlayerStats.
 */
export function calculateCombatStats(
  level: number,
  streak: number = 0,
  equippedItem?: string | null
): PlayerCombatStats {
  const safeLevel = Math.max(1, Number(level) || 1);
  const safeStreak = Math.max(0, Number(streak) || 0);

  const req =
    equippedItem && equippedItem !== "none"
      ? REAGENT_LEVEL_REQUIREMENTS[equippedItem]
      : null;
  const validEquippedItem =
    req && safeLevel >= req.requiredLevel ? equippedItem! : null;

  const hasShield = validEquippedItem === "erlenmeyer_shield";
  const hasClarity = validEquippedItem === "pipette_clarity";
  const hasSaline = validEquippedItem === "buffered_saline";
  const hasImmersionOil = validEquippedItem === "immersion_oil";
  const hasPrism = validEquippedItem === "spectrophotometer_prism";
  const hasBap = validEquippedItem === "blood_agar_plate";
  const hasHeparin = validEquippedItem === "heparin_tube";

  const maxHp = 100 + (safeLevel - 1) * 15 + (hasShield ? 20 : 0);
  const baseDamage = 25 + safeLevel * 2;
  const { multiplier, bonusDamageFactor } = getStreakMultiplier(safeStreak);
  const bonusDamage = Math.round(baseDamage * bonusDamageFactor);
  const totalDamage = baseDamage + bonusDamage;

  const defense =
    5 +
    Math.floor(safeLevel * 1.2) +
    (hasShield ? 15 : 0) +
    (hasHeparin ? 8 : 0);

  const critRate = Math.min(
    50,
    15 + Math.min(25, safeStreak * 2) + (hasClarity || hasPrism ? 10 : 0)
  );

  let equippedItemName = "None Equipped";
  let equippedItemBuff = "No active combat buff";
  let equippedItemIcon = "🎒";
  let equippedItemImageUrl: string | undefined;

  if (hasShield) {
    equippedItemName = "Erlenmeyer Shield";
    equippedItemBuff = "Grants +20 blue shield HP in boss battles";
    equippedItemIcon = "🛡️";
    equippedItemImageUrl = "/images/bossbattleItems/ErlenmayerShield.png";
  } else if (hasClarity) {
    equippedItemName = "Pipette of Clarity";
    equippedItemBuff = "Removes 1 wrong answer choice";
    equippedItemIcon = "🧪";
    equippedItemImageUrl = "/images/bossbattleItems/PippeteofClarity.png";
  } else if (hasSaline) {
    equippedItemName = "Buffered Saline";
    equippedItemBuff = "Neutralizes poison and toxic debuffs from the boss";
    equippedItemIcon = "💧";
    equippedItemImageUrl = "/images/bossbattleItems/BufferedSaline.png";
  } else if (hasImmersionOil) {
    equippedItemName = "Immersion Oil";
    equippedItemBuff = "Highlights the key clue in Case Study questions";
    equippedItemIcon = "🔬";
    equippedItemImageUrl = "/images/bossbattleItems/ImmersionOil.svg";
  } else if (hasPrism) {
    equippedItemName = "Spectrophotometer Prism";
    equippedItemBuff = "Deals +25% bonus attack damage on a 2+ streak";
    equippedItemIcon = "🌈";
    equippedItemImageUrl = "/images/bossbattleItems/SpectroPrism.svg";
  } else if (hasBap) {
    equippedItemName = "Blood Agar Plate";
    equippedItemBuff =
      "Swaps your current question for a fresh one (up to 3 per battle)";
    equippedItemIcon = "🧫";
    equippedItemImageUrl = "/images/bossbattleItems/BloodAgarPlate.svg";
  } else if (hasHeparin) {
    equippedItemName = "Heparin Tube";
    equippedItemBuff =
      "Prevents defeat by surviving a fatal blow with 1 HP (once per battle)";
    equippedItemIcon = "🧪";
    equippedItemImageUrl = "/images/bossbattleItems/HeparinTube.svg";
  }

  return {
    maxHp,
    baseDamage,
    bonusDamage,
    totalDamage,
    defense,
    critRate,
    multiplier,
    equippedItemId: validEquippedItem,
    equippedItemName,
    equippedItemBuff,
    equippedItemIcon,
    equippedItemImageUrl,
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// Mongo / Date Helpers
// ══════════════════════════════════════════════════════════════════════════════

export function buildUserIdValues(userId: string): any[] {
  const vals: any[] = [userId];
  if (/^[0-9a-fA-F]{24}$/.test(userId)) {
    vals.push({ $oid: userId });
  }
  return vals;
}

export function buildMongoIdFilter(id: string): any {
  if (/^[0-9a-fA-F]{24}$/.test(id)) {
    return { $or: [{ _id: { $oid: id } }, { _id: id }] };
  }
  return { _id: id };
}

export function extractMongoId(val: any): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (val.$oid) return String(val.$oid);
  if (typeof val.toString === "function") return val.toString();
  return String(val);
}

export function parseMongoDateValue(val: any): Date | null {
  const raw = val?.$date ?? val;
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

export function getLocalTodayDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfCalendarDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function diffCalendarDays(later: Date, earlier: Date): number {
  return Math.round(
    (startOfCalendarDay(later) - startOfCalendarDay(earlier)) / 86_400_000
  );
}

function parseDateOnlyOrIso(raw: any): Date | null {
  if (!raw) return null;
  if (typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    const [y, m, d] = raw.trim().split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return parseMongoDateValue(raw);
}

// ══════════════════════════════════════════════════════════════════════════════
// DailyLogin & Streak Validation
// ══════════════════════════════════════════════════════════════════════════════

export interface StreakValidationResult {
  streak: number;
  streakBroken: boolean;
  previousStreak?: number;
  firstName?: string;
  lastName?: string;
}

/**
 * Validates and dynamically syncs the student's streak across DailyLogin,
 * Achievement, ExamResult, and User.loginStreak/User.streak.
 */
export async function syncAndValidateUserStreak(
  db: any = prisma,
  userId: string,
  currentStreak: number = 0
): Promise<StreakValidationResult> {
  if (!userId) return { streak: 0, streakBroken: false };

  try {
    const [lastAchievement, lastExam, rawMongo] = await Promise.all([
      typeof db?.achievement?.findFirst === "function"
        ? db.achievement
            .findFirst({
              where: { userId, type: "quest" },
              orderBy: { timestamp: "desc" },
              select: { timestamp: true },
            })
            .catch(() => null)
        : Promise.resolve(null),
      typeof db?.examResult?.findFirst === "function"
        ? db.examResult
            .findFirst({
              where: { userId },
              orderBy: { timestamp: "desc" },
              select: { timestamp: true },
            })
            .catch(() => null)
        : Promise.resolve(null),
      (async () => {
        if (typeof db?.$runCommandRaw !== "function") {
          return { mongoUser: null, latestDailyLogin: null };
        }
        try {
          const idValues = buildUserIdValues(userId);
          const [uRes, dlRes]: any[] = await Promise.all([
            db
              .$runCommandRaw({
                find: "User",
                filter: buildMongoIdFilter(userId),
                limit: 1,
              })
              .catch(() => null),
            db
              .$runCommandRaw({
                find: "DailyLogin",
                filter: {
                  $or: [
                    { userId: { $in: idValues } },
                    { studentId: { $in: idValues } },
                  ],
                },
                sort: { createdAt: -1 },
                limit: 1,
              })
              .catch(() => null),
          ]);
          return {
            mongoUser: uRes?.cursor?.firstBatch?.[0] || null,
            latestDailyLogin: dlRes?.cursor?.firstBatch?.[0] || null,
          };
        } catch {
          return { mongoUser: null, latestDailyLogin: null };
        }
      })(),
    ]);

    const { mongoUser, latestDailyLogin } = rawMongo;

    const loginStreak = Math.max(
      0,
      Number(latestDailyLogin?.consecutiveStreak ?? 0),
      Number(latestDailyLogin?.loginStreak ?? 0),
      Number(mongoUser?.loginStreak ?? 0),
      Number(mongoUser?.streak ?? 0),
      Number(currentStreak ?? 0)
    );

    const activityDates: Date[] = [];
    if (lastAchievement?.timestamp) {
      activityDates.push(new Date(lastAchievement.timestamp));
    }
    if (lastExam?.timestamp) {
      activityDates.push(new Date(lastExam.timestamp));
    }
    const dlCreated = parseMongoDateValue(latestDailyLogin?.createdAt);
    if (dlCreated) activityDates.push(dlCreated);
    const dlDateKey = parseDateOnlyOrIso(latestDailyLogin?.dateKey);
    if (dlDateKey) activityDates.push(dlDateKey);
    const muLastDate = parseDateOnlyOrIso(mongoUser?.lastLoginDate);
    if (muLastDate) activityDates.push(muLastDate);
    const muLastAt = parseMongoDateValue(mongoUser?.lastLoginAt);
    if (muLastAt) activityDates.push(muLastAt);

    if (activityDates.length === 0) {
      if (currentStreak > 0 && typeof db.user?.update === "function") {
        await db.user
          .update({ where: { id: userId }, data: { streak: 0 } })
          .catch(() => {});
      }
      return {
        streak: 0,
        streakBroken: false,
        firstName: mongoUser?.firstName,
        lastName: mongoUser?.lastName,
      };
    }

    activityDates.sort((a, b) => b.getTime() - a.getTime());
    const mostRecentActivity = activityDates[0];
    const daysDiff = diffCalendarDays(new Date(), mostRecentActivity);

    if (daysDiff >= 2) {
      if (loginStreak > 0 || currentStreak > 0) {
        if (typeof db.user?.update === "function") {
          await db.user
            .update({ where: { id: userId }, data: { streak: 0 } })
            .catch(() => {});
        }
        if (typeof db.$runCommandRaw === "function") {
          await db
            .$runCommandRaw({
              update: "User",
              updates: [
                {
                  q: buildMongoIdFilter(userId),
                  u: { $set: { loginStreak: 0, streak: 0 } },
                },
              ],
            })
            .catch(() => {});
        }
        return {
          streak: 0,
          streakBroken: true,
          previousStreak: Math.max(currentStreak, loginStreak),
          firstName: mongoUser?.firstName,
          lastName: mongoUser?.lastName,
        };
      }
      return {
        streak: 0,
        streakBroken: true,
        firstName: mongoUser?.firstName,
        lastName: mongoUser?.lastName,
      };
    }

    const finalStreak =
      loginStreak > 0
        ? loginStreak
        : daysDiff <= 1
        ? Math.max(1, currentStreak)
        : 0;

    if (finalStreak !== currentStreak && typeof db.user?.update === "function") {
      await db.user
        .update({ where: { id: userId }, data: { streak: finalStreak } })
        .catch(() => {});
    }

    return {
      streak: finalStreak,
      streakBroken: false,
      firstName: mongoUser?.firstName,
      lastName: mongoUser?.lastName,
    };
  } catch (err) {
    console.warn("syncAndValidateUserStreak notice:", err);
    return { streak: currentStreak || 0, streakBroken: false };
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// Canonical Subject Metrics & Scorecard Engine (Game Formula SSoT)
// ══════════════════════════════════════════════════════════════════════════════

export interface CanonicalSubjectMetric {
  subject: string;
  shortName: string;
  radarLabel: string;
  completion: number;
  mastery: number;
  proficiency: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  lessonsDone: number;
  totalLessons: number;
  masteryStatus:
    | "Not Started"
    | "In Training"
    | "Proficient"
    | "Mastered"
    | "Needs Focus";
  status:
    | "Not Started"
    | "In Training"
    | "Proficient"
    | "Mastered"
    | "Needs Focus";
  points: number;
  topicCoverage: number;
  passingTopics: number;
  totalTopics: number;
  totalAvailableQuestions: number;
  volumeBenchmark: number;
}

export interface TopicCoverageInput {
  totalQuestions?: number;
  totalTopics?: number;
  masteredCount?: number;
  proficientCount?: number;
  passingTopics?: number;
  topicCoverage?: number;
}

export interface ComputeSubjectMetricsParams {
  student: any;
  dbSubjects?: any[];
  userSettings?: any;
  questionCountsBySubject?: Map<string, number>;
  topicBreakdownBySubject?: Map<string, TopicCoverageInput>;
}

/**
 * Pure canonical calculation for a single subject using the Game's formula:
 * - proficiency = Math.round(rawAccuracy * min(1, totalQAnswered / min(availableBankQuestions, 300|150)))
 * - Falls back to dbMastery.proficiency when totalQAnswered === 0
 * - Status gates require proficiency + topicCoverage + completion thresholds
 */
export function calculateCanonicalSubjectProficiency(input: {
  subject: string;
  dbMastery?: {
    proficiency?: number | null;
    status?: string | null;
    topicCoverage?: number | null;
    passingTopics?: number | null;
    totalTopics?: number | null;
  } | null;
  exams?: Array<{
    score?: number | null;
    total?: number | null;
    accuracy?: number | null;
  }>;
  completedLessons?: number;
  totalLessons?: number;
  availableQuestionsCount?: number;
  topicStats?: TopicCoverageInput | null;
}): {
  proficiency: number;
  rawAccuracy: number;
  completion: number;
  status: CanonicalSubjectMetric["status"];
  lessonsDone: number;
  totalLessons: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  topicCoverage: number;
  passingTopics: number;
  totalTopics: number;
  totalAvailableQuestions: number;
  volumeBenchmark: number;
  points: number;
} {
  const {
    subject,
    dbMastery,
    exams = [],
    completedLessons = 0,
    totalLessons = 2,
    availableQuestionsCount,
    topicStats,
  } = input;

  const safeTotalLessons = Math.max(1, totalLessons);
  const actualLessonsDone = Math.max(0, completedLessons);
  const completion = Math.min(
    100,
    Math.round((actualLessonsDone / safeTotalLessons) * 100)
  );

  const totalQAnswered = exams.reduce(
    (sum, r) => sum + (Number(r.total) || 0),
    0
  );
  const totalCorrect = exams.reduce(
    (sum, r) => sum + (Number(r.score) || 0),
    0
  );
  const rawAccuracy =
    totalQAnswered > 0 ? (totalCorrect / totalQAnswered) * 100 : 0;

  const totalAvailableQuestions =
    topicStats?.totalQuestions ?? availableQuestionsCount ?? 0;
  const volumeBenchmark = getSubjectVolumeBenchmark(
    subject,
    totalAvailableQuestions
  );
  const volumeWeight = Math.min(1.0, totalQAnswered / volumeBenchmark);

  let proficiency = 0;
  if (totalQAnswered > 0) {
    proficiency = Math.round(rawAccuracy * volumeWeight);
  } else if (dbMastery && typeof dbMastery.proficiency === "number") {
    proficiency = dbMastery.proficiency;
  }

  const totalTopics =
    topicStats?.totalTopics ?? dbMastery?.totalTopics ?? 0;
  const passingTopics =
    totalQAnswered > 0
      ? topicStats?.passingTopics ??
        (topicStats?.masteredCount ?? 0) + (topicStats?.proficientCount ?? 0)
      : dbMastery?.passingTopics ?? 0;

  const topicCoverage =
    typeof topicStats?.topicCoverage === "number"
      ? topicStats.topicCoverage
      : totalTopics > 0 && totalQAnswered > 0
      ? Math.round((passingTopics / totalTopics) * 100)
      : dbMastery?.topicCoverage ?? 0;

  const meetsProficientTopicCoverage =
    totalTopics > 0 ? topicCoverage >= 75 : true;
  const meetsMasteredTopicCoverage =
    totalTopics > 0 ? topicCoverage >= 85 : true;

  let status: CanonicalSubjectMetric["status"] = "Not Started";
  if (totalQAnswered === 0 && completion === 0) {
    status = "Not Started";
  } else if (
    proficiency >= 90 &&
    meetsMasteredTopicCoverage &&
    completion >= 75
  ) {
    status = "Mastered";
  } else if (
    proficiency >= 75 &&
    meetsProficientTopicCoverage &&
    completion >= 25
  ) {
    status = "Proficient";
  } else if (proficiency >= 50 || completion > 0 || totalQAnswered > 0) {
    status = "In Training";
  } else {
    status = "Needs Focus";
  }

  // Canonical Game formula: 12 pts per 1% proficiency + 6 pts per 1% completion (uncapped)
  const points = Math.round(proficiency * 12 + completion * 6);

  return {
    proficiency,
    rawAccuracy: Math.round(rawAccuracy),
    completion,
    status,
    lessonsDone: actualLessonsDone,
    totalLessons: safeTotalLessons,
    totalQuestionsAnswered: totalQAnswered,
    totalCorrect,
    topicCoverage,
    passingTopics,
    totalTopics,
    totalAvailableQuestions,
    volumeBenchmark,
    points,
  };
}

export function calculateReadinessScore(
  items: (number | { proficiency?: number | null })[]
): number {
  if (!items || items.length === 0) return 0;
  const scores = items.map((item) =>
    typeof item === "number" ? item : (item.proficiency ?? 0)
  );
  const total = scores.reduce((sum, s) => sum + (s || 0), 0);
  return Math.round((total / scores.length) * 10) / 10;
}

export function calculateStandingTier(
  readinessScore: number,
  totalPoints: number = 0
): string {
  if (readinessScore >= 85) return "High Distinction";
  if (readinessScore >= 70) return "Proficient Standing";
  if (readinessScore < 50 && totalPoints < 500) return "Needs Focus";
  return "In Training";
}

/**
 * Resolves the active subject list and total module/lesson map per canonical subject.
 */
export function resolveSubjectCurriculumMap(dbSubjects?: any[]): {
  standardSubjects: string[];
  lessonCountMap: Map<string, number>;
  validModuleIdsMap: Map<string, Set<string>>;
} {
  const lessonCountMap = new Map<string, number>();
  const validModuleIdsMap = new Map<string, Set<string>>();

  const dbSubjectNames =
    Array.isArray(dbSubjects) && dbSubjects.length > 0
      ? dbSubjects
          .filter((s: any) => {
            const norm = normalizeSubjectDomain(s.name || "");
            const isOfficial = OFFICIAL_DISCIPLINES.some(
              (o) => normalizeSubjectDomain(o) === norm
            );
            const hasModules =
              Array.isArray(s.modules) &&
              s.modules.some((m: any) => m.isPublished !== false);
            return isOfficial || hasModules;
          })
          .map((s: any) => s.name as string)
      : null;

  const standardSubjects =
    dbSubjectNames && dbSubjectNames.length > 0
      ? dbSubjectNames
      : [...OFFICIAL_DISCIPLINES];

  if (Array.isArray(dbSubjects)) {
    for (const sub of dbSubjects) {
      const key = normalizeSubjectDomain(sub.name || "");
      const publishedModules = Array.isArray(sub.modules)
        ? sub.modules.filter((m: any) => m.isPublished !== false)
        : [];
      if (publishedModules.length > 0) {
        lessonCountMap.set(key, publishedModules.length);
        validModuleIdsMap.set(
          key,
          new Set(publishedModules.map((m: any) => String(m.id || m._id)))
        );
      }
    }
  }

  return { standardSubjects, lessonCountMap, validModuleIdsMap };
}

/**
 * Computes canonical subjectMetrics, scorecardSummary, accuracyHistory,
 * and activeObjective for a student (100% parity between Admin and Game).
 */
export function computeSubjectMetricsAndScorecard(
  params: ComputeSubjectMetricsParams
) {
  const {
    student,
    dbSubjects,
    userSettings,
    questionCountsBySubject,
    topicBreakdownBySubject,
  } = params;

  const { standardSubjects, lessonCountMap, validModuleIdsMap } =
    resolveSubjectCurriculumMap(dbSubjects);

  const allCompletions = student.lessonCompletions || [];
  const allExamResults = student.examResults || [];
  const allMastery = student.mastery || [];
  const allAchievements = student.achievements || [];
  const allStudyPlans = (student.studyPlans || []).map((sp: any) => ({
    ...sp,
    id: extractMongoId(sp.id || sp._id),
    startDate: sp.startDate
      ? new Date(sp.startDate).toISOString()
      : sp.createdAt
      ? new Date(sp.createdAt).toISOString()
      : new Date().toISOString(),
    endDate: sp.endDate
      ? new Date(sp.endDate).toISOString()
      : sp.targetDate
      ? new Date(sp.targetDate).toISOString()
      : new Date().toISOString(),
    targetDate: sp.endDate
      ? new Date(sp.endDate).toISOString()
      : sp.targetDate
      ? new Date(sp.targetDate).toISOString()
      : new Date().toISOString(),
    priority: sp.priority || "MEDIUM",
    goal: sp.goal || "",
    targetQuestions:
      typeof sp.targetQuestions === "number" ? sp.targetQuestions : 50,
    targetAccuracy:
      typeof sp.targetAccuracy === "number" ? sp.targetAccuracy : 75,
    notes: sp.notes || "",
    status: sp.status || "IN_PROGRESS",
  }));

  const subjectMetrics: CanonicalSubjectMetric[] = standardSubjects.map(
    (subjectName) => {
      const canonical = normalizeSubjectDomain(subjectName);
      const validIds = validModuleIdsMap.get(canonical);
      const totalLessons = lessonCountMap.get(canonical) || 2;

      const completedCount = allCompletions.filter((c: any) => {
        const isDone = String(c.status || "").toLowerCase() === "completed";
        if (!isDone) return false;
        const subjectMatches =
          c.subject === subjectName || matchSubjectNames(c.subject, canonical);
        if (!subjectMatches) return false;
        if (validIds && validIds.size > 0 && c.lessonId) {
          return validIds.has(String(c.lessonId));
        }
        return true;
      }).length;

      const matchedExams = allExamResults.filter((e: any) =>
        matchSubjectNames(e.subject, canonical)
      );

      const dbMasteryRecord = allMastery.find((m: any) =>
        matchSubjectNames(m.subject, canonical)
      );

      const topicStats =
        topicBreakdownBySubject?.get(canonical) ||
        topicBreakdownBySubject?.get(subjectName) ||
        null;

      const availableQCount =
        topicStats?.totalQuestions ??
        questionCountsBySubject?.get(canonical) ??
        questionCountsBySubject?.get(subjectName);

      const calc = calculateCanonicalSubjectProficiency({
        subject: subjectName,
        dbMastery: dbMasteryRecord,
        exams: matchedExams,
        completedLessons: completedCount,
        totalLessons,
        availableQuestionsCount: availableQCount,
        topicStats,
      });

      return {
        subject: subjectName,
        shortName: subjectName.split(" ")[0],
        radarLabel:
          RADAR_LABELS[subjectName] ||
          RADAR_LABELS[canonical] ||
          subjectName.split(" ")[0],
        completion: calc.completion,
        mastery: calc.proficiency,
        proficiency: calc.proficiency,
        totalQuestionsAnswered: calc.totalQuestionsAnswered,
        totalCorrect: calc.totalCorrect,
        lessonsDone: calc.lessonsDone,
        totalLessons: calc.totalLessons,
        masteryStatus: calc.status,
        status: calc.status,
        points: calc.points,
        topicCoverage: calc.topicCoverage,
        passingTopics: calc.passingTopics,
        totalTopics: calc.totalTopics,
        totalAvailableQuestions: calc.totalAvailableQuestions,
        volumeBenchmark: calc.volumeBenchmark,
      };
    }
  );

  const disciplinePoints = subjectMetrics.reduce(
    (acc, m) => acc + (m.points || 0),
    0
  );
  const totalPoints = disciplinePoints + (student.xp || 0);
  const avgProficiency = calculateReadinessScore(subjectMetrics);
  const avgCompletion =
    subjectMetrics.length > 0
      ? Math.round(
          subjectMetrics.reduce((acc, m) => acc + m.completion, 0) /
            subjectMetrics.length
        )
      : 0;
  const masteredCount = subjectMetrics.filter(
    (m) => m.status === "Mastered"
  ).length;

  const tierStanding = calculateStandingTier(avgProficiency, totalPoints);

  const accuracyHistory = standardSubjects.map((subName) => {
    const canonical = normalizeSubjectDomain(subName);
    const relevantExams = allExamResults.filter((e: any) =>
      matchSubjectNames(e.subject, canonical)
    );
    const relevantAchievements = allAchievements.filter(
      (a: any) =>
        matchSubjectNames(a.subject, canonical) &&
        a.accuracy !== null &&
        a.accuracy !== undefined
    );

    let avgAcc = 0;
    let attemptCount = relevantExams.length;
    const totalScore = relevantExams.reduce(
      (sum: number, r: any) => sum + (r.score || 0),
      0
    );
    const totalQuestions = relevantExams.reduce(
      (sum: number, r: any) => sum + (r.total || 0),
      0
    );

    if (relevantExams.length > 0) {
      const sumAcc = relevantExams.reduce((sum: number, r: any) => {
        const itemAcc =
          r.accuracy !== undefined && r.accuracy !== null
            ? r.accuracy
            : r.total
            ? (r.score / r.total) * 100
            : 0;
        return sum + itemAcc;
      }, 0);
      avgAcc = Math.round(sumAcc / relevantExams.length);
    } else if (relevantAchievements.length > 0) {
      const sumAcc = relevantAchievements.reduce(
        (sum: number, a: any) => sum + (a.accuracy || 0),
        0
      );
      avgAcc = Math.round(sumAcc / relevantAchievements.length);
      attemptCount = relevantAchievements.length;
    }

    return {
      subject: RADAR_LABELS[canonical] || canonical.split(" ")[0],
      fullSubjectName: canonical,
      avgAccuracy: avgAcc,
      attemptCount,
      totalScore,
      totalQuestions,
    };
  });

  const now = new Date();
  const futurePlans = allStudyPlans
    .filter(
      (p: any) =>
        new Date(p.endDate || p.targetDate || p.createdAt) >= now
    )
    .sort((a: any, b: any) => {
      const dateA = new Date(
        a.endDate || a.targetDate || a.createdAt
      ).getTime();
      const dateB = new Date(
        b.endDate || b.targetDate || b.createdAt
      ).getTime();
      return dateA - dateB;
    });

  const activePlan =
    futurePlans.length > 0 ? futurePlans[0] : allStudyPlans[0] || null;

  let activeObjective: any = null;
  if (activePlan) {
    const targetEndDate = new Date(
      activePlan.endDate || activePlan.targetDate || activePlan.createdAt
    );
    const diffDays = Math.max(
      0,
      Math.ceil((targetEndDate.getTime() - now.getTime()) / 86_400_000)
    );
    const matchedMetric = subjectMetrics.find((m) =>
      matchSubjectNames(m.subject, activePlan.subject)
    );

    activeObjective = {
      id: String(activePlan.id || ""),
      subject: activePlan.subject,
      startDate: activePlan.startDate,
      endDate: activePlan.endDate,
      targetDate: activePlan.endDate || activePlan.targetDate,
      priority: activePlan.priority || "MEDIUM",
      goal: activePlan.goal || "",
      targetQuestions:
        typeof activePlan.targetQuestions === "number"
          ? activePlan.targetQuestions
          : 50,
      targetAccuracy:
        typeof activePlan.targetAccuracy === "number"
          ? activePlan.targetAccuracy
          : 75,
      notes: activePlan.notes || "",
      status: activePlan.status || "IN_PROGRESS",
      daysRemaining: diffDays,
      mastery: matchedMetric?.proficiency ?? matchedMetric?.mastery ?? 0,
      completion: matchedMetric?.completion ?? 0,
      statusMastery: matchedMetric?.status ?? "In Training",
    };
  }

  return {
    userSettings: userSettings || {
      userId: student.id,
      focusSubject: "none",
      targetExamDate: null,
      targetBatch: "",
      school: "",
      dailyQuota: 50,
      defaultDifficulty: "MEDIUM",
    },
    studyPlans: allStudyPlans,
    subjectMetrics,
    accuracyHistory,
    avgProficiency: Number(avgProficiency.toFixed(1)),
    avgCompletion,
    totalPoints,
    disciplinePoints,
    scorecardSummary: {
      totalPoints,
      disciplinePoints,
      avgProficiency: Number(avgProficiency.toFixed(1)),
      avgCompletion,
      masteredCount,
      totalSubjects: standardSubjects.length,
      tierStanding,
    },
    activeObjective,
  };
}

/**
 * Option 2: Point-Weighted Subject + PRC Board Weights Academic Standing
 * Uses full-curriculum GWA (20/20/20/20/10/10) and PRC <50% condition rule.
 */
export function computeStudentOption2Standing(
  student: any,
  dbSubjects?: any[]
) {
  const examResults = student.examResults || [];
  const totalExamsTaken = examResults.length;

  const subjectMap = new Map<string, { name: string; weight: number }>();
  if (Array.isArray(dbSubjects) && dbSubjects.length > 0) {
    for (const sub of dbSubjects) {
      const canonical = normalizeSubjectDomain(sub.name);
      const weight =
        typeof sub.weightPercent === "number" && sub.weightPercent > 0
          ? sub.weightPercent
          : CANONICAL_BOARD_WEIGHTS[canonical] ?? 10;
      subjectMap.set(canonical, { name: canonical, weight });
    }
  }

  for (const [canonName, defaultWeight] of Object.entries(
    CANONICAL_BOARD_WEIGHTS
  )) {
    const key = normalizeSubjectDomain(canonName);
    if (!subjectMap.has(key)) {
      subjectMap.set(key, { name: key, weight: defaultWeight });
    }
  }

  const subjectAggregates = new Map<
    string,
    { totalCorrect: number; totalQuestions: number; examCount: number }
  >();
  for (const exam of examResults) {
    const domain = normalizeSubjectDomain(exam.subject || "");
    const agg = subjectAggregates.get(domain) || {
      totalCorrect: 0,
      totalQuestions: 0,
      examCount: 0,
    };
    agg.totalCorrect += exam.score || 0;
    agg.totalQuestions += exam.total || 0;
    agg.examCount += 1;
    subjectAggregates.set(domain, agg);
  }

  const evaluatedSubjects: Array<{
    subject: string;
    score: number;
    weight: number;
    tested: boolean;
    totalCorrect: number;
    totalQuestions: number;
    examCount: number;
  }> = [];

  for (const [domainKey, meta] of subjectMap.entries()) {
    const agg = subjectAggregates.get(domainKey);
    const tested = Boolean(agg && agg.totalQuestions > 0);
    const totalCorrect = agg?.totalCorrect || 0;
    const totalQuestions = agg?.totalQuestions || 0;
    const score = tested
      ? Math.round((totalCorrect / totalQuestions) * 100)
      : 0;
    evaluatedSubjects.push({
      subject: meta.name,
      score,
      weight: meta.weight,
      tested,
      totalCorrect,
      totalQuestions,
      examCount: agg?.examCount || 0,
    });
  }

  if (totalExamsTaken === 0) {
    return {
      overallScore: 0,
      academicStanding: "UNTESTED" as const,
      isFailing: false,
      conditionFailed: false,
      conditionFailedSubjects: [] as string[],
      failingSubjects: [] as string[],
      evaluatedSubjects,
    };
  }

  const weightedSum = evaluatedSubjects.reduce(
    (acc, s) => acc + s.score * s.weight,
    0
  );
  const totalBoardWeight = evaluatedSubjects.reduce(
    (acc, s) => acc + s.weight,
    0
  );
  const overallScore =
    totalBoardWeight > 0 ? Math.round(weightedSum / totalBoardWeight) : 0;

  const conditionFailedSubjects = evaluatedSubjects
    .filter((s) => s.score < 50)
    .map((s) => s.subject);
  const conditionFailed = conditionFailedSubjects.length > 0;

  const failingSubjects = evaluatedSubjects
    .filter((s) => s.score < 75)
    .map((s) => s.subject);

  const isFailing = overallScore < 75 || conditionFailed;
  const academicStanding: "FAILING" | "PASSING" | "UNTESTED" = isFailing
    ? "FAILING"
    : "PASSING";

  return {
    overallScore,
    academicStanding,
    isFailing,
    conditionFailed,
    conditionFailedSubjects,
    failingSubjects,
    evaluatedSubjects,
  };
}

/**
 * Computes Calendar Pace Lag and Engagement Cadence using the actual
 * module/lesson count from subjectMetrics or curriculum modules instead of a
 * hardcoded 2-lesson denominator.
 */
export function computeCalendarPaceAndEngagement(params: {
  student: any;
  activePlan: any;
  lessonCompletions: any[];
  questionAttemptsOrSummary: any;
  achievements: any[];
  examResults: any[];
  subjectMetrics?: CanonicalSubjectMetric[];
}) {
  const {
    student,
    activePlan,
    lessonCompletions,
    questionAttemptsOrSummary,
    achievements,
    examResults,
    subjectMetrics,
  } = params;
  const now = new Date();

  let calendarPace: {
    status: "ON_TRACK" | "BEHIND" | "CRITICAL" | "NOT_SCHEDULED";
    expectedPercent: number;
    actualPercent: number;
    lagPercent: number;
    activeSubject?: string;
    targetDate?: string | null;
  } = {
    status: "NOT_SCHEDULED",
    expectedPercent: 0,
    actualPercent: 0,
    lagPercent: 0,
  };

  if (activePlan && activePlan.subject) {
    const startDate = activePlan.startDate
      ? new Date(activePlan.startDate)
      : activePlan.createdAt
      ? new Date(activePlan.createdAt)
      : now;
    const endDate = activePlan.endDate
      ? new Date(activePlan.endDate)
      : activePlan.targetDate
      ? new Date(activePlan.targetDate)
      : new Date(startDate.getTime() + 14 * 86_400_000);

    const totalDuration = Math.max(1, endDate.getTime() - startDate.getTime());
    const elapsed = Math.max(0, now.getTime() - startDate.getTime());
    const expectedPercent =
      totalDuration > 0
        ? Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)))
        : now >= endDate
        ? 100
        : 0;

    const matchedMetric = subjectMetrics?.find((m) =>
      matchSubjectNames(m.subject, activePlan.subject)
    );

    let actualPercent = 0;
    if (matchedMetric) {
      actualPercent = matchedMetric.completion;
    } else {
      const completedLessons = lessonCompletions.filter(
        (c: any) =>
          matchSubjectNames(c.subject, activePlan.subject) &&
          String(c.status || "").toLowerCase() === "completed"
      ).length;
      const expectedLessonsCount = Math.max(2, completedLessons || 2);
      actualPercent = Math.min(
        100,
        Math.round((completedLessons / expectedLessonsCount) * 100)
      );
    }

    const lagPercent = actualPercent - expectedPercent;

    let status: "ON_TRACK" | "BEHIND" | "CRITICAL";
    if (now > endDate && actualPercent < 100) {
      status = "CRITICAL";
    } else if (lagPercent < -25) {
      status = "CRITICAL";
    } else if (lagPercent < -10) {
      status = "BEHIND";
    } else {
      status = "ON_TRACK";
    }

    calendarPace = {
      status,
      expectedPercent,
      actualPercent,
      lagPercent,
      activeSubject: activePlan.subject,
      targetDate: activePlan.endDate || activePlan.targetDate || null,
    };
  }

  const activityDates: number[] = [];
  if (student.createdAt) {
    activityDates.push(new Date(student.createdAt).getTime());
  }

  let weeklyAttemptCount = 0;
  const sevenDaysAgo = now.getTime() - 7 * 86_400_000;

  if (Array.isArray(questionAttemptsOrSummary)) {
    for (const qa of questionAttemptsOrSummary) {
      if (qa.lastAttempt) {
        const ts = new Date(qa.lastAttempt).getTime();
        activityDates.push(ts);
        if (ts >= sevenDaysAgo) {
          weeklyAttemptCount += qa.attempts || 1;
        }
      }
    }
  } else if (questionAttemptsOrSummary) {
    if (questionAttemptsOrSummary.latestAttemptMs) {
      activityDates.push(questionAttemptsOrSummary.latestAttemptMs);
    }
    weeklyAttemptCount = questionAttemptsOrSummary.weeklyAttemptCount || 0;
  }

  for (const ach of achievements) {
    if (ach.timestamp) activityDates.push(new Date(ach.timestamp).getTime());
  }
  for (const ex of examResults) {
    if (ex.timestamp) activityDates.push(new Date(ex.timestamp).getTime());
  }
  for (const lc of lessonCompletions) {
    if (lc.updatedAt) activityDates.push(new Date(lc.updatedAt).getTime());
  }

  const latestTimestamp =
    activityDates.length > 0
      ? Math.max(...activityDates)
      : student.createdAt
      ? new Date(student.createdAt).getTime()
      : now.getTime();
  const latestDate = new Date(latestTimestamp);
  const daysSinceLastActive = Math.max(
    0,
    Math.floor((now.getTime() - latestTimestamp) / 86_400_000)
  );

  let engagementStatus: "ACTIVE" | "LOW_CADENCE" | "DORMANT";
  if (daysSinceLastActive > 5) {
    engagementStatus = "DORMANT";
  } else if (
    daysSinceLastActive >= 3 ||
    (weeklyAttemptCount === 0 && daysSinceLastActive >= 2)
  ) {
    engagementStatus = "LOW_CADENCE";
  } else {
    engagementStatus = "ACTIVE";
  }

  return {
    calendarPace,
    engagement: {
      status: engagementStatus,
      lastActiveAt: latestDate.toISOString(),
      daysSinceLastActive,
      weeklyAttemptCount,
    },
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// Topic Mastery & Available Question Bank Counts Aggregator
// ══════════════════════════════════════════════════════════════════════════════

export interface CanonicalTopicDetail {
  id: string;
  name: string;
  subject: string;
  totalQuestions: number;
  attemptedQuestions: number;
  totalAttempts: number;
  totalCorrect: number;
  accuracy: number;
  mastery: number;
  status: "Needs Review" | "Proficient" | "Mastered" | "Unattempted";
  diagnosticNote?: string;
  lastPracticed?: string | null;
}

export interface CanonicalSubjectTopicBreakdown {
  subject: string;
  totalTopics: number;
  masteredCount: number;
  proficientCount: number;
  needsReviewCount: number;
  unattemptedCount: number;
  overallAccuracy: number;
  totalQuestions: number;
  totalAnswered: number;
  passingTopics: number;
  topicCoverage: number;
  topics: CanonicalTopicDetail[];
}

export interface TopicMasteryComputationResult {
  studentId: string;
  studentName: string;
  summary: {
    overallTopicReadinessSummary: string;
    priorityWeakTopics: Array<{
      topic: string;
      subject: string;
      accuracy: number;
      totalAttempts: number;
      totalQuestions: number;
      status: "Needs Review" | "Proficient" | "Mastered" | "Unattempted";
      diagnosticNote: string;
    }>;
    masteredAnchorTopics: Array<{
      topic: string;
      subject: string;
      accuracy: number;
      totalAttempts: number;
      totalQuestions: number;
      status: "Needs Review" | "Proficient" | "Mastered" | "Unattempted";
      diagnosticNote: string;
    }>;
    coachingTip: string;
    overallAccuracy: number;
    totalTopicsCount: number;
    masteredCount: number;
    proficientCount: number;
    needsReviewCount: number;
    unattemptedCount: number;
  };
  subjectsBreakdown: CanonicalSubjectTopicBreakdown[];
  breakdownMap: Map<string, CanonicalSubjectTopicBreakdown>;
  questionCountsBySubject: Map<string, number>;
  allTopics: CanonicalTopicDetail[];
}

/**
 * Fetches approved question bank counts grouped by canonical subject name.
 */
export async function fetchQuestionCountsBySubject(
  db: any = prisma,
  dbSubjects?: any[]
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (typeof db?.question?.findMany !== "function") {
    return counts;
  }

  try {
    const subjects =
      dbSubjects ||
      (await db.subject
        ?.findMany({ select: { id: true, name: true } })
        .catch(() => [])) ||
      [];
    const idToCanon = new Map<string, string>();
    for (const s of subjects) {
      idToCanon.set(String(s.id), normalizeSubjectDomain(s.name));
    }

    const questions: any[] = await db.question
      .findMany({
        where: { status: "APPROVED" },
        select: { subjectId: true },
      })
      .catch(() => []);

    for (const q of questions) {
      const canon = idToCanon.get(String(q.subjectId));
      if (canon) {
        counts.set(canon, (counts.get(canon) || 0) + 1);
      }
    }
  } catch {
    // Gracefully fallback to empty counts when question model unavailable
  }

  return counts;
}

/**
 * Canonical Topic Mastery aggregator combining DB Topic definitions,
 * approved Questions, UserQuestionAttempt (matching both string and ObjectId userId),
 * and completed ExamResult subjects. Never injects synthetic fallback anchors.
 */
export async function computeTopicMasteryForStudent(
  db: any = prisma,
  studentId: string,
  options?: {
    subject?: string;
    studentName?: string;
    preloadedSubjects?: any[];
    examResults?: any[];
  }
): Promise<TopicMasteryComputationResult> {
  const dbSubjects =
    options?.preloadedSubjects ||
    (await db.subject
      ?.findMany({
        select: { id: true, name: true, icon: true },
        orderBy: { createdAt: "asc" },
      })
      .catch(() => [])) ||
    [];

  const subjectIdToName = new Map<string, string>();
  dbSubjects.forEach((sub: any) => {
    subjectIdToName.set(String(sub.id), normalizeSubjectDomain(sub.name));
  });

  // Fetch canonical Topic docs if collection exists via $runCommandRaw
  let dbTopicsRaw: any[] = [];
  if (typeof db?.$runCommandRaw === "function") {
    try {
      const rawT: any = await db.$runCommandRaw({
        find: "Topic",
        batchSize: 500,
      });
      dbTopicsRaw = rawT?.cursor?.firstBatch || [];
    } catch {
      dbTopicsRaw = [];
    }
  }

  // Fetch approved questions
  let questionDocs: any[] = [];
  if (typeof db?.question?.findMany === "function") {
    questionDocs = await db.question
      .findMany({
        where: { status: "APPROVED" },
        select: {
          id: true,
          topic: true,
          subjectId: true,
          subject: { select: { id: true, name: true } },
        },
      })
      .catch(() => []);
  }

  // Count approved questions per canonical subject
  const questionCountsBySubject = new Map<string, number>();
  const questionMetaMap = new Map<string, { topic: string; subject: string }>();

  for (const q of questionDocs) {
    const sName = q.subject?.name
      ? normalizeSubjectDomain(q.subject.name)
      : subjectIdToName.get(String(q.subjectId)) || "General MTLE";
    const tName = (q.topic || "General Concepts").trim();
    questionMetaMap.set(String(q.id), { topic: tName, subject: sName });
    questionCountsBySubject.set(
      sName,
      (questionCountsBySubject.get(sName) || 0) + 1
    );
  }

  // Determine which subjects the student has actually taken an exam/quest in
  const studentExams =
    options?.examResults ||
    (await db.examResult
      ?.findMany({
        where: { userId: studentId },
        select: { subject: true },
      })
      .catch(() => [])) ||
    [];
  const examSubjectSet = new Set<string>(
    studentExams
      .map((e: any) => normalizeSubjectDomain(e.subject || ""))
      .filter(Boolean)
  );

  // Fetch user attempts using both string and ObjectId userId when $runCommandRaw is available
  let userAttempts: any[] = [];
  if (typeof db?.$runCommandRaw === "function") {
    try {
      const idValues = buildUserIdValues(studentId);
      const rawAtt: any = await db.$runCommandRaw({
        find: "UserQuestionAttempt",
        filter: { userId: { $in: idValues } },
        batchSize: 5000,
      });
      userAttempts = rawAtt?.cursor?.firstBatch || [];
    } catch {
      userAttempts = [];
    }
  } else if (typeof db?.userQuestionAttempt?.findMany === "function") {
    userAttempts = await db.userQuestionAttempt
      .findMany({
        where: { userId: studentId },
        include: {
          question: {
            select: {
              id: true,
              topic: true,
              subjectId: true,
              subject: { select: { id: true, name: true } },
            },
          },
        },
      })
      .catch(() => []);
  }

  const topicStats = new Map<
    string,
    {
      id: string;
      name: string;
      subject: string;
      totalQuestions: number;
      attemptedQuestions: number;
      totalAttempts: number;
      totalCorrect: number;
      lastPracticed?: string | null;
      seenQuestionIds: Set<string>;
    }
  >();

  // Seed from DB Topic collection first, then canonical map
  for (const t of dbTopicsRaw) {
    const subName =
      subjectIdToName.get(extractMongoId(t.subjectId)) ||
      normalizeSubjectDomain(t.subjectName || "");
    const tName = (t.name || "").trim();
    if (!subName || !tName) continue;
    const key = `${subName}:::${tName.toLowerCase()}`;
    if (!topicStats.has(key)) {
      topicStats.set(key, {
        id: extractMongoId(t._id) || `${subName}-${tName}`.toLowerCase(),
        name: tName,
        subject: subName,
        totalQuestions: 0,
        attemptedQuestions: 0,
        totalAttempts: 0,
        totalCorrect: 0,
        lastPracticed: null,
        seenQuestionIds: new Set(),
      });
    }
  }

  Object.entries(CANONICAL_TOPICS_BY_SUBJECT).forEach(
    ([subName, topicList]) => {
      topicList.forEach((tName) => {
        const key = `${subName}:::${tName.toLowerCase().trim()}`;
        if (!topicStats.has(key)) {
          topicStats.set(key, {
            id: `${subName}-${tName}`
              .replace(/[^a-zA-Z0-9]/g, "-")
              .toLowerCase(),
            name: tName,
            subject: subName,
            totalQuestions: 0,
            attemptedQuestions: 0,
            totalAttempts: 0,
            totalCorrect: 0,
            lastPracticed: null,
            seenQuestionIds: new Set(),
          });
        }
      });
    }
  );

  for (const q of questionDocs) {
    const qMeta = questionMetaMap.get(String(q.id));
    if (!qMeta) continue;
    const key = `${qMeta.subject}:::${qMeta.topic.toLowerCase()}`;
    let entry = topicStats.get(key);
    if (!entry) {
      entry = {
        id: String(q.id),
        name: qMeta.topic,
        subject: qMeta.subject,
        totalQuestions: 0,
        attemptedQuestions: 0,
        totalAttempts: 0,
        totalCorrect: 0,
        lastPracticed: null,
        seenQuestionIds: new Set(),
      };
      topicStats.set(key, entry);
    }
    entry.totalQuestions++;
  }

  for (const att of userAttempts) {
    const qId = extractMongoId(att.questionId || att.question?.id);
    const meta = qId ? questionMetaMap.get(qId) : undefined;
    const subName =
      meta?.subject ||
      (att.question?.subject?.name
        ? normalizeSubjectDomain(att.question.subject.name)
        : subjectIdToName.get(String(att.question?.subjectId)) || "");
    const tName = meta?.topic || (att.question?.topic || "").trim();

    if (!subName || !tName) continue;
    // Match Game rule: only attribute topic mastery if an exam/quest has been completed in this subject
    if (examSubjectSet.size > 0 && !examSubjectSet.has(subName)) continue;

    const key = `${subName}:::${tName.toLowerCase()}`;
    let entry = topicStats.get(key);
    if (!entry) {
      entry = {
        id: qId || `${subName}-${tName}`.toLowerCase(),
        name: tName,
        subject: subName,
        totalQuestions: 1,
        attemptedQuestions: 0,
        totalAttempts: 0,
        totalCorrect: 0,
        lastPracticed: null,
        seenQuestionIds: new Set(),
      };
      topicStats.set(key, entry);
    }

    const numCorrect = Math.max(0, Number(att.correct) || 0);
    const numAttempts = Math.max(1, Number(att.attempts) || 1, numCorrect);
    entry.totalAttempts += numAttempts;
    entry.totalCorrect += numCorrect;
    if (qId && !entry.seenQuestionIds.has(qId)) {
      entry.seenQuestionIds.add(qId);
      entry.attemptedQuestions++;
    } else if (!qId) {
      entry.attemptedQuestions++;
    }

    const lastDate = parseMongoDateValue(att.lastAttempt);
    if (lastDate) {
      const iso = lastDate.toISOString();
      if (!entry.lastPracticed || lastDate > new Date(entry.lastPracticed)) {
        entry.lastPracticed = iso;
      }
    }
  }

  const allTopics: CanonicalTopicDetail[] = [];
  let grandTotalAttempts = 0;
  let grandTotalCorrect = 0;
  let masteredCount = 0;
  let proficientCount = 0;
  let needsReviewCount = 0;
  let unattemptedCount = 0;

  const groupedBySubject = new Map<string, CanonicalTopicDetail[]>();

  topicStats.forEach((t) => {
    grandTotalAttempts += t.totalAttempts;
    grandTotalCorrect += t.totalCorrect;

    const accuracy =
      t.totalAttempts > 0
        ? Math.round((t.totalCorrect / t.totalAttempts) * 100)
        : 0;
    const coverageRatio =
      t.totalQuestions > 0
        ? Math.min(
            1.0,
            t.attemptedQuestions / Math.min(5, Math.max(1, t.totalQuestions))
          )
        : 0;
    const mastery =
      t.totalAttempts > 0
        ? Math.round(accuracy * (0.6 + 0.4 * coverageRatio))
        : 0;

    let status: CanonicalTopicDetail["status"] = "Unattempted";
    let diagnosticNote = "Not yet attempted in arena quests.";

    if (t.totalAttempts === 0) {
      status = "Unattempted";
      unattemptedCount++;
    } else if (
      accuracy >= 85 &&
      t.attemptedQuestions >= Math.min(3, Math.max(1, t.totalQuestions))
    ) {
      status = "Mastered";
      masteredCount++;
      diagnosticNote = `Strong command with ${accuracy}% accuracy across ${t.totalAttempts} attempts.`;
    } else if (accuracy >= 70 && t.totalAttempts >= 2) {
      status = "Proficient";
      proficientCount++;
      diagnosticNote = `Solid proficiency at ${accuracy}%, approaching mastery threshold.`;
    } else {
      status = "Needs Review";
      needsReviewCount++;
      diagnosticNote =
        accuracy < 50
          ? `Critical gap (${accuracy}% accuracy). Needs foundational remediation.`
          : `Developing accuracy (${accuracy}%). Practice targeted flashcards.`;
    }

    const detail: CanonicalTopicDetail = {
      id: t.id,
      name: t.name,
      subject: t.subject,
      totalQuestions: t.totalQuestions,
      attemptedQuestions: t.attemptedQuestions,
      totalAttempts: t.totalAttempts,
      totalCorrect: t.totalCorrect,
      accuracy,
      mastery,
      status,
      diagnosticNote,
      lastPracticed: t.lastPracticed,
    };

    allTopics.push(detail);
    if (!groupedBySubject.has(t.subject)) {
      groupedBySubject.set(t.subject, []);
    }
    groupedBySubject.get(t.subject)!.push(detail);
  });

  const statusOrder: Record<string, number> = {
    "Needs Review": 1,
    Proficient: 2,
    Unattempted: 3,
    Mastered: 4,
  };
  const sortTopics = (arr: CanonicalTopicDetail[]) =>
    arr.sort((a, b) => {
      const diff = statusOrder[a.status] - statusOrder[b.status];
      if (diff !== 0) return diff;
      if (a.status === "Needs Review" || a.status === "Proficient") {
        return a.accuracy - b.accuracy;
      }
      return b.totalQuestions - a.totalQuestions;
    });

  sortTopics(allTopics);

  const subjectsBreakdown: CanonicalSubjectTopicBreakdown[] = [];
  const breakdownMap = new Map<string, CanonicalSubjectTopicBreakdown>();

  groupedBySubject.forEach((sTopics, subName) => {
    sortTopics(sTopics);
    const activeSubTopics =
      sTopics.some((t) => t.totalQuestions > 0)
        ? sTopics.filter((t) => t.totalQuestions > 0)
        : sTopics;

    let sAttempts = 0;
    let sCorrect = 0;
    let sQ = 0;
    let sAns = 0;
    let sM = 0;
    let sP = 0;
    let sN = 0;
    let sU = 0;

    for (const st of activeSubTopics) {
      sAttempts += st.totalAttempts;
      sCorrect += st.totalCorrect;
      sQ += st.totalQuestions;
      sAns += st.attemptedQuestions;
      if (st.status === "Mastered") sM++;
      else if (st.status === "Proficient") sP++;
      else if (st.status === "Needs Review") sN++;
      else sU++;
    }

    const totalTopics = activeSubTopics.length;
    const passingTopics = sM + sP;
    const topicCoverage =
      totalTopics > 0 && sAns > 0
        ? Math.round((passingTopics / totalTopics) * 100)
        : 0;

    const item: CanonicalSubjectTopicBreakdown = {
      subject: subName,
      totalTopics,
      masteredCount: sM,
      proficientCount: sP,
      needsReviewCount: sN,
      unattemptedCount: sU,
      overallAccuracy:
        sAttempts > 0 ? Math.round((sCorrect / sAttempts) * 100) : 0,
      totalQuestions: sQ,
      totalAnswered: sAns,
      passingTopics,
      topicCoverage,
      topics: activeSubTopics,
    };

    subjectsBreakdown.push(item);
    breakdownMap.set(subName, item);
  });

  const overallAccuracy =
    grandTotalAttempts > 0
      ? Math.round((grandTotalCorrect / grandTotalAttempts) * 100)
      : 0;

  const weakCandidates = [...allTopics]
    .filter(
      (t) =>
        (t.totalAttempts > 0 && t.accuracy < 75) ||
        t.status === "Needs Review"
    )
    .sort((a, b) => a.accuracy - b.accuracy || b.totalAttempts - a.totalAttempts);

  const priorityWeakTopics = weakCandidates.slice(0, 3).map((t) => ({
    topic: t.name,
    subject: t.subject,
    accuracy: t.accuracy,
    totalAttempts: t.totalAttempts,
    totalQuestions: t.totalQuestions,
    status: t.status,
    diagnosticNote:
      t.diagnosticNote || `Targeted review recommended (${t.accuracy}%).`,
  }));

  const masteredCandidates = [...allTopics]
    .filter(
      (t) =>
        t.totalAttempts >= 1 &&
        (t.status === "Mastered" ||
          t.status === "Proficient" ||
          t.accuracy >= 70)
    )
    .sort((a, b) => b.accuracy - a.accuracy || b.totalAttempts - a.totalAttempts);

  const masteredAnchorTopics = masteredCandidates.slice(0, 2).map((t) => ({
    topic: t.name,
    subject: t.subject,
    accuracy: t.accuracy,
    totalAttempts: t.totalAttempts,
    totalQuestions: t.totalQuestions,
    status: t.status,
    diagnosticNote:
      t.diagnosticNote ||
      `Demonstrated solid competency anchor with ${t.accuracy}% accuracy across ${t.totalAttempts} attempts.`,
  }));

  const displayName = options?.studentName || "Aspirant";
  let overallTopicReadinessSummary =
    "No topic-level quest attempts recorded yet. Complete Quest Arena rounds to unlock personalized topic diagnostics.";
  if (grandTotalAttempts > 0) {
    if (overallAccuracy >= 75 && needsReviewCount <= 3) {
      overallTopicReadinessSummary = `${displayName} demonstrates solid conceptual anchors across ${masteredCount} mastered topics. Target remaining unattempted subtopics to solidify board readiness.`;
    } else if (overallAccuracy >= 60) {
      overallTopicReadinessSummary = `${displayName} exhibits balanced baseline familiarity across evaluated subtopics. Prioritizing remediation drills in ${
        priorityWeakTopics[0]?.topic || "weak areas"
      } will yield strong score gains.`;
    } else {
      overallTopicReadinessSummary = `${displayName} is experiencing conceptual friction across ${needsReviewCount} subtopics. Prescribe focused flash question drills to build score stabilization.`;
    }
  }

  let filteredTopics = allTopics;
  if (options?.subject && options.subject !== "ALL") {
    const targetSub = normalizeSubjectDomain(options.subject);
    filteredTopics = allTopics.filter((t) => t.subject === targetSub);
  }

  return {
    studentId,
    studentName: displayName,
    summary: {
      overallTopicReadinessSummary,
      priorityWeakTopics,
      masteredAnchorTopics,
      coachingTip:
        "Focus on active recall in your lowest-accuracy subtopics before attempting full-length mock board exams.",
      overallAccuracy,
      totalTopicsCount: allTopics.length,
      masteredCount,
      proficientCount,
      needsReviewCount,
      unattemptedCount,
    },
    subjectsBreakdown,
    breakdownMap,
    questionCountsBySubject,
    allTopics: filteredTopics,
  };
}
