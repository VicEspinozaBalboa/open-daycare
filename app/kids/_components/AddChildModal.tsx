"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

interface AddChildForm {
  name: string;
  birthDate: string;
  room: string;
  allergies: string;
  medicalNotes: string;
}

type AddChildErrors = Partial<Record<keyof AddChildForm, string>>;

interface AddChildModalProps {
  open: boolean;
  rooms: string[];
  onClose: () => void;
}

const labelClassName =
  "block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B] mb-2";

const fieldClassName =
  "w-full p-[13px_16px] rounded-[14px] border-[length:1.5px] bg-white text-[15px] text-[#3F362E] placeholder:text-[#B6A99B] focus:outline-none";

const errorClassName = "mt-1 text-[12.5px] font-bold text-[#D9583C]";

const focusableSelector =
  'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])';

function fieldBorderClass(invalid: boolean): string {
  return invalid ? "border-[#D9583C]" : "border-[#EADFD0]";
}

function createEmptyForm(room: string): AddChildForm {
  return {
    name: "",
    birthDate: "",
    room,
    allergies: "",
    medicalNotes: "",
  };
}

function parseBirthDate(value: string): Date | null {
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

function validate(form: AddChildForm): AddChildErrors {
  const errors: AddChildErrors = {};

  if (form.name.trim() === "") {
    errors.name = "Ingresá el nombre completo.";
  }

  const birthDate = form.birthDate.trim();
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

  if (form.room.trim() === "") {
    errors.room = "Seleccioná una sala.";
  }

  return errors;
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#B0A290"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function AddChildModal({
  open,
  rooms,
  onClose,
}: AddChildModalProps) {
  const defaultRoom = rooms[0] ?? "";
  const [form, setForm] = useState<AddChildForm>(() =>
    createEmptyForm(defaultRoom),
  );
  const [errors, setErrors] = useState<AddChildErrors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const birthDateRef = useRef<HTMLInputElement>(null);
  const roomRef = useRef<HTMLSelectElement>(null);
  const dialogRef = useRef<HTMLFormElement>(null);

  const resetAndClose = useCallback(() => {
    setForm(createEmptyForm(defaultRoom));
    setErrors({});
    onClose();
  }, [defaultRoom, onClose]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const scrollContainer = dialogRef.current?.closest(
      "main",
    ) as HTMLElement | null;
    const bodyOverflow = document.body.style.overflow;
    const containerOverflow = scrollContainer?.style.overflow ?? "";

    document.body.style.overflow = "hidden";
    if (scrollContainer) {
      scrollContainer.style.overflow = "hidden";
    }
    nameRef.current?.focus();

    return () => {
      document.body.style.overflow = bodyOverflow;
      if (scrollContainer) {
        scrollContainer.style.overflow = containerOverflow;
      }
      previouslyFocused?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        resetAndClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        focusableSelector,
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, resetAndClose]);

  function updateField<K extends keyof AddChildForm>(
    field: K,
    value: AddChildForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.birthDate) {
        birthDateRef.current?.focus();
      } else if (nextErrors.room) {
        roomRef.current?.focus();
      }
      return;
    }

    resetAndClose();
  }

  if (!open) return null;

  return (
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) resetAndClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[rgba(63,54,46,0.35)] p-[40px_24px]"
    >
      <form
        ref={dialogRef}
        onSubmit={handleSubmit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-child-title"
        className="w-full max-w-[520px] overflow-hidden rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]"
      >
        <div className="flex items-center justify-between border-b border-[#ECE0D0] p-[20px_26px]">
          <button
            type="button"
            onClick={resetAndClose}
            className="cursor-pointer text-[15px] font-bold text-[#94887B]"
          >
            Cancelar
          </button>
          <span
            id="add-child-title"
            className="font-display text-[18px] font-semibold text-[#3F362E]"
          >
            Agregar niño
          </span>
          <button
            type="submit"
            className="cursor-pointer text-[15px] font-extrabold text-[#D9583C]"
          >
            Guardar
          </button>
        </div>

        <div className="p-[24px_26px]">
          <div className="mb-[18px]">
            <label htmlFor="add-child-name" className={labelClassName}>
              NOMBRE COMPLETO
            </label>
            <input
              ref={nameRef}
              id="add-child-name"
              name="name"
              type="text"
              placeholder="Ej. Martina López"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "add-child-name-error" : undefined}
              className={`${fieldClassName} ${fieldBorderClass(Boolean(errors.name))}`}
            />
            {errors.name ? (
              <p id="add-child-name-error" className={errorClassName}>
                {errors.name}
              </p>
            ) : null}
          </div>

          <div className="mb-[18px] flex gap-[14px]">
            <div className="flex-1">
              <label htmlFor="add-child-birth-date" className={labelClassName}>
                FECHA DE NACIMIENTO
              </label>
              <input
                ref={birthDateRef}
                id="add-child-birth-date"
                name="birthDate"
                type="text"
                placeholder="dd/mm/aaaa"
                value={form.birthDate}
                onChange={(event) =>
                  updateField("birthDate", event.target.value)
                }
                aria-invalid={Boolean(errors.birthDate)}
                aria-describedby={
                  errors.birthDate ? "add-child-birth-date-error" : undefined
                }
                className={`${fieldClassName} ${fieldBorderClass(Boolean(errors.birthDate))}`}
              />
              {errors.birthDate ? (
                <p id="add-child-birth-date-error" className={errorClassName}>
                  {errors.birthDate}
                </p>
              ) : null}
            </div>
            <div className="flex-1">
              <label htmlFor="add-child-room" className={labelClassName}>
                SALA
              </label>
              <div className="relative">
                <select
                  ref={roomRef}
                  id="add-child-room"
                  name="room"
                  value={form.room}
                  onChange={(event) => updateField("room", event.target.value)}
                  aria-invalid={Boolean(errors.room)}
                  aria-describedby={
                    errors.room ? "add-child-room-error" : undefined
                  }
                  className={`${fieldClassName} ${fieldBorderClass(Boolean(errors.room))} cursor-pointer appearance-none pr-10 font-bold`}
                >
                  {rooms.map((room) => (
                    <option key={room} value={room}>
                      {room}
                    </option>
                  ))}
                </select>
                <ChevronIcon />
              </div>
              {errors.room ? (
                <p id="add-child-room-error" className={errorClassName}>
                  {errors.room}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mb-[18px]">
            <label htmlFor="add-child-allergies" className={labelClassName}>
              ALERGIAS (ETIQUETAS)
            </label>
            <input
              id="add-child-allergies"
              name="allergies"
              type="text"
              placeholder="Ej. Maní, Lactosa"
              value={form.allergies}
              onChange={(event) => updateField("allergies", event.target.value)}
              className={`${fieldClassName} ${fieldBorderClass(false)}`}
            />
          </div>

          <div>
            <label htmlFor="add-child-notes" className={labelClassName}>
              NOTAS MÉDICAS
            </label>
            <textarea
              id="add-child-notes"
              name="medicalNotes"
              placeholder="Indicaciones, medicación, contactos…"
              value={form.medicalNotes}
              onChange={(event) =>
                updateField("medicalNotes", event.target.value)
              }
              className={`${fieldClassName} ${fieldBorderClass(false)} min-h-[90px] resize-y leading-[1.5]`}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
