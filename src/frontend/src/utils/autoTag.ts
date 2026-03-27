import { Tag } from "../backend";

const STUDY_KEYWORDS = [
  "homework",
  "study",
  "chapter",
  "exam",
  "read",
  "learn",
  "quiz",
  "test",
  "lecture",
  "assignment",
  "essay",
  "thesis",
  "course",
  "class",
  "revision",
];
const WORK_KEYWORDS = [
  "invoice",
  "client",
  "meeting",
  "deadline",
  "report",
  "project",
  "email",
  "work",
  "presentation",
  "proposal",
  "budget",
  "hr",
  "onboard",
  "review",
];
const ERRAND_KEYWORDS = [
  "grocery",
  "errand",
  "call",
  "buy",
  "pick up",
  "drop off",
  "appointment",
  "doctor",
  "dentist",
  "pharmacy",
  "post",
  "mail",
  "bank",
  "pay",
  "renew",
];
const IDEA_KEYWORDS = [
  "idea",
  "think",
  "explore",
  "brainstorm",
  "concept",
  "design",
  "plan",
  "research",
  "consider",
  "maybe",
  "what if",
  "try",
];

export function autoTag(title: string): Tag {
  const lower = title.toLowerCase();
  if (STUDY_KEYWORDS.some((k) => lower.includes(k))) return Tag.study;
  if (WORK_KEYWORDS.some((k) => lower.includes(k))) return Tag.work;
  if (ERRAND_KEYWORDS.some((k) => lower.includes(k))) return Tag.errand;
  if (IDEA_KEYWORDS.some((k) => lower.includes(k))) return Tag.idea;
  return Tag.personal;
}
