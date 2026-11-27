export interface StudentNameLike {
  initials?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  email?: string | null;
}

/**
 * Canonical initials formula matching BoardQuest Game & API:
 * Uses `firstName[0] + lastName[0]` when split names exist,
 * otherwise first + last word initials (or first 2 chars for single-word names).
 */
export function getStudentInitials(student?: StudentNameLike | null): string {
  if (!student) return "BQ";
  if (student.initials && student.initials.trim()) {
    return student.initials.trim().toUpperCase();
  }

  const first = (student.firstName || "").trim();
  const last = (student.lastName || "").trim();
  if (first && last) {
    return `${first[0]}${last[0]}`.toUpperCase();
  }

  const rawName = (student.name || "").trim();
  const words = rawName ? rawName.split(/\s+/).filter(Boolean) : [];
  if (words.length >= 2) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  }
  if (first) {
    return first.slice(0, 2).toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  if (student.email) {
    return student.email.slice(0, 2).toUpperCase();
  }
  return "BQ";
}

/**
 * Canonical XP streak bonus percentage matching `calculateTotalXp` in Game:
 * >=30 days -> +50% | >=14 -> +30% | >=7 -> +15% | >=3 -> +5% | <3 -> 0%
 */
export function getStreakXpBonusPercent(streak?: number | null): number {
  const s = Math.max(0, Number(streak) || 0);
  if (s >= 30) return 50;
  if (s >= 14) return 30;
  if (s >= 7) return 15;
  if (s >= 3) return 5;
  return 0;
}
