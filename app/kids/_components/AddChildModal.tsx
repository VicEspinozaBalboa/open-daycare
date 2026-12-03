"use client";

import { useState } from "react";
import type { FormEvent } from "react";

interface AddChildForm {
  name: string;
  birthDate: string;
  room: string;
  allergies: string;
  medicalNotes: string;
}

interface AddChildModalProps {
  open: boolean;
  rooms: string[];
  onClose: () => void;
}

const labelClassName =
  "block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B] mb-2";

const fieldClassName =
  "w-full p-[13px_16px] rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white text-[15px] text-[#3F362E] placeholder:text-[#B6A99B] focus:outline-none";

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
  const [form, setForm] = useState<AddChildForm>({
    name: "",
    birthDate: "",
    room: rooms[0] ?? "",
    allergies: "",
    medicalNotes: "",
  });

  function updateField<K extends keyof AddChildForm>(
    field: K,
    value: AddChildForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[rgba(63,54,46,0.35)] p-[40px_24px]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[520px] overflow-hidden rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]"
      >
        <div className="flex items-center justify-between border-b border-[#ECE0D0] p-[20px_26px]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-[15px] font-bold text-[#94887B]"
          >
            Cancelar
          </button>
          <span className="font-display text-[18px] font-semibold text-[#3F362E]">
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
          <label htmlFor="add-child-name" className={labelClassName}>
            NOMBRE COMPLETO
          </label>
          <input
            id="add-child-name"
            name="name"
            type="text"
            placeholder="Ej. Martina López"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            className={`${fieldClassName} mb-[18px]`}
          />

          <div className="mb-[18px] flex gap-[14px]">
            <div className="flex-1">
              <label htmlFor="add-child-birth-date" className={labelClassName}>
                FECHA DE NACIMIENTO
              </label>
              <input
                id="add-child-birth-date"
                name="birthDate"
                type="text"
                placeholder="dd/mm/aaaa"
                value={form.birthDate}
                onChange={(event) =>
                  updateField("birthDate", event.target.value)
                }
                className={fieldClassName}
              />
            </div>
            <div className="flex-1">
              <label htmlFor="add-child-room" className={labelClassName}>
                SALA
              </label>
              <div className="relative">
                <select
                  id="add-child-room"
                  name="room"
                  value={form.room}
                  onChange={(event) => updateField("room", event.target.value)}
                  className={`${fieldClassName} cursor-pointer appearance-none pr-10 font-bold`}
                >
                  {rooms.map((room) => (
                    <option key={room} value={room}>
                      {room}
                    </option>
                  ))}
                </select>
                <ChevronIcon />
              </div>
            </div>
          </div>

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
            className={`${fieldClassName} mb-[18px]`}
          />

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
            className={`${fieldClassName} min-h-[90px] resize-y leading-[1.5]`}
          />
        </div>
      </form>
    </div>
  );
}
