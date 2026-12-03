"use server";

import { revalidatePath } from "next/cache";
import { createChild } from "./children";
import type { Child } from "./children";
import {
  validateChildInput,
  type AddChildErrors,
  type AddChildInput,
} from "./childForm";

export type AddChildActionResult =
  | { ok: true; child: Child }
  | { ok: false; errors: AddChildErrors; message: string };

export async function addChildAction(
  input: AddChildInput,
): Promise<AddChildActionResult> {
  const normalized: AddChildInput = {
    name: String(input?.name ?? ""),
    birthDate: String(input?.birthDate ?? ""),
    room: String(input?.room ?? ""),
    allergies: String(input?.allergies ?? ""),
    medicalNotes: String(input?.medicalNotes ?? ""),
  };

  const errors = validateChildInput(normalized);
  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      message: "Revisá los datos ingresados.",
    };
  }

  try {
    const child = await createChild(normalized);
    revalidatePath("/kids");
    return { ok: true, child };
  } catch {
    return {
      ok: false,
      errors: {},
      message: "No se pudo guardar el niño. Intentá de nuevo.",
    };
  }
}
