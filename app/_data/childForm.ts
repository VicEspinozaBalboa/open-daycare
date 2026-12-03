export interface AddChildInput {
  name: string;
  birthDate: string;
  room: string;
  allergies: string;
  medicalNotes: string;
}

export type AddChildErrors = Partial<Record<keyof AddChildInput, string>>;

const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const AVATAR_PALETTE = [
  { avatarBg: "#A9D9E8", avatarText: "#1F7A93" },
  { avatarBg: "#F4B8CC", avatarText: "#C44A7A" },
  { avatarBg: "#B9DEC4", avatarText: "#3E8B62" },
  { avatarBg: "#F4DC8E", avatarText: "#9A7B1E" },
  { avatarBg: "#C9B6E8", avatarText: "#7B5FC0" },
  { avatarBg: "#F2937A", avatarText: "#B25249" },
];

export function parseBirthDate(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function validateChildInput(input: AddChildInput): AddChildErrors {
  const errors: AddChildErrors = {};

  if (input.name.trim() === "") {
    errors.name = "Ingresá el nombre completo.";
  }

  const birthDate = input.birthDate.trim();
  if (birthDate === "") {
    errors.birthDate = "Ingresá la fecha de nacimiento.";
  } else {
    const parsed = parseBirthDate(birthDate);
    if (!parsed) {
      errors.birthDate = "Ingresá una fecha válida (dd/mm/aaaa).";
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (parsed > today) {
        errors.birthDate = "La fecha no puede ser futura.";
      }
    }
  }

  if (input.room.trim() === "") {
    errors.room = "Seleccioná una sala.";
  }

  return errors;
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatBirthDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatJoinedAt(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function computeAge(birthDate: Date, now: Date): string {
  let age = now.getFullYear() - birthDate.getFullYear();
  const beforeBirthday =
    now.getMonth() < birthDate.getMonth() ||
    (now.getMonth() === birthDate.getMonth() &&
      now.getDate() < birthDate.getDate());

  if (beforeBirthday) age -= 1;
  if (age < 0) age = 0;

  return `${age} año${age === 1 ? "" : "s"}`;
}

export function pickAvatar(name: string): {
  avatarBg: string;
  avatarText: string;
} {
  let index = 0;
  for (const character of name) {
    index = (index + character.charCodeAt(0)) % AVATAR_PALETTE.length;
  }
  return AVATAR_PALETTE[index];
}
