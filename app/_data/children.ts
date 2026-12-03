import { readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  computeAge,
  formatBirthDate,
  formatJoinedAt,
  parseBirthDate,
  pickAvatar,
  slugify,
} from "./childForm";
import type { AddChildInput } from "./childForm";

export type ParentStatus = "active" | "pending";

export interface ChildParent {
  id: string;
  name: string;
  relation: string;
  status: ParentStatus;
  initial: string;
  color: string;
}

export interface Child {
  id: string;
  name: string;
  age: string;
  room: string;
  initial: string;
  avatarBg: string;
  avatarText: string;
  allergyLabel?: string;
  allergies?: string;
  medicalNotes?: string;
  birthDate: string;
  joinedAt: string;
  parents: ChildParent[];
}

const CHILDREN_FILE = path.join(process.cwd(), "app/_data/children.json");

// Temporary compatibility export while pages migrate to the async helpers.
export const children: Child[] = JSON.parse(
  readFileSync(CHILDREN_FILE, "utf8"),
) as Child[];

async function readChildrenFile(): Promise<Child[]> {
  const raw = await readFile(CHILDREN_FILE, "utf8");
  return JSON.parse(raw) as Child[];
}

export async function getChildren(): Promise<Child[]> {
  return readChildrenFile();
}

export async function getChildById(id: string): Promise<Child | undefined> {
  const all = await readChildrenFile();
  return all.find((child) => child.id === id);
}

function uniqueId(base: string, existing: Child[]): string {
  const ids = new Set(existing.map((child) => child.id));
  if (!ids.has(base)) return base;

  let suffix = 2;
  while (ids.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export async function createChild(input: AddChildInput): Promise<Child> {
  const existing = await readChildrenFile();
  const now = new Date();

  const name = input.name.trim();
  const birthDate = parseBirthDate(input.birthDate);
  if (!birthDate) {
    throw new Error("Invalid birth date");
  }

  const id = uniqueId(slugify(name) || "nino", existing);
  const allergies = input.allergies.trim();
  const medicalNotes = input.medicalNotes.trim();
  const firstAllergy = allergies.split(",")[0].trim();
  const avatar = pickAvatar(name);

  const child: Child = {
    id,
    name,
    age: computeAge(birthDate, now),
    room: input.room.trim(),
    initial: name.charAt(0).toUpperCase(),
    avatarBg: avatar.avatarBg,
    avatarText: avatar.avatarText,
    birthDate: formatBirthDate(birthDate),
    joinedAt: formatJoinedAt(now),
    parents: [],
  };

  if (firstAllergy) {
    child.allergyLabel = firstAllergy.toUpperCase();
    child.allergies = allergies;
  }

  if (medicalNotes) {
    child.medicalNotes = medicalNotes;
  }

  await writeFile(
    CHILDREN_FILE,
    `${JSON.stringify([child, ...existing], null, 2)}\n`,
    "utf8",
  );

  return child;
}
