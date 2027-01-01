"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { Media } from "@/lib/posts";
import { uploadImage, type Folder } from "./upload";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  type?: string;
  rows?: number;
  placeholder?: string;
}

export function Field({ label, value, onChange, hint, type = "text", rows, placeholder }: FieldProps) {
  const id = useId();
  const shared = {
    id,
    value,
    placeholder,
    "aria-describedby": hint ? `${id}-hint` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {rows ? <textarea rows={rows} {...shared} /> : <input type={type} {...shared} />}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

/** Edits a list as text, one item per comma or per line. */
export function ListField({
  value,
  onChange,
  by,
  ...rest
}: Omit<FieldProps, "value" | "onChange"> & { value: string[]; onChange: (v: string[]) => void; by: "comma" | "line" }) {
  const split = (text: string) =>
    text
      .split(by === "comma" ? "," : "\n")
      .map((s) => s.trim())
      .filter(Boolean);
  const join = (items: string[]) => items.join(by === "comma" ? ", " : "\n");
  const [text, setText] = useState(() => join(value));
  // Follow outside changes (such as reordering) without fighting what's being typed
  const shown = join(split(text)) === join(value) ? text : join(value);
  return (
    <Field
      {...rest}
      value={shown}
      onChange={(next) => {
        setText(next);
        onChange(split(next));
      }}
    />
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

const SWATCHES = [
  { key: "violet", name: "Sage", color: "var(--sage)" },
  { key: "cyan", name: "Fern", color: "var(--fern)" },
  { key: "lime", name: "Yellow", color: "var(--crayon-yellow)" },
  { key: "orange", name: "Clay", color: "var(--clay)" },
] as const;
export type Accent = (typeof SWATCHES)[number]["key"];

export function CrayonPicker({ value, onChange }: { value: Accent; onChange: (v: Accent) => void }) {
  const name = useId();
  return (
    <fieldset className="field swatches">
      <legend>Crayon</legend>
      {SWATCHES.map((s) => (
        <label key={s.key} title={s.name} style={{ background: s.color }}>
          <input type="radio" name={name} checked={value === s.key} onChange={() => onChange(s.key)} aria-label={s.name} />
        </label>
      ))}
    </fieldset>
  );
}

/** Up, down and delete for an item in a list. */
export function RowTools<T>({
  items,
  index,
  onChange,
  name,
}: {
  items: T[];
  index: number;
  onChange: (items: T[]) => void;
  name: string;
}) {
  const move = (by: number) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    onChange(next);
  };
  return (
    <div className="row-tools">
      <button type="button" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => move(-1)}>
        <ArrowUp aria-hidden="true" />
      </button>
      <button type="button" aria-label={`Move ${name} down`} disabled={index === items.length - 1} onClick={() => move(1)}>
        <ArrowDown aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Delete ${name}`}
        onClick={() => window.confirm(`Delete ${name}?`) && onChange(items.filter((_, i) => i !== index))}
      >
        <Trash2 aria-hidden="true" />
      </button>
    </div>
  );
}

export function UploadButton({
  label,
  folder,
  multiple,
  onDone,
}: {
  label: string;
  folder: Folder;
  multiple?: boolean;
  onDone: (media: Media[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  // You may keep typing while a picture uploads, so finish with the newest handler
  const finish = useRef(onDone);
  useEffect(() => {
    finish.current = onDone;
  });

  const upload = async (files: File[]) => {
    setError("");
    const done: Media[] = [];
    try {
      for (const [i, file] of files.entries()) {
        setProgress(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…");
        done.push(await uploadImage(file, folder));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed.");
    }
    setProgress("");
    if (done.length) finish.current(done);
  };

  return (
    <div>
      <button type="button" className="btn btn-small" disabled={!!progress} onClick={() => input.current?.click()}>
        {progress || label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) upload(files);
        }}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Photos with captions that can be added, moved and removed. */
export function PhotosField({
  label,
  hint,
  photos,
  folder,
  onChange,
}: {
  label: string;
  hint?: string;
  photos: Media[];
  folder: Folder;
  onChange: (photos: Media[]) => void;
}) {
  return (
    <div className="field">
      <span>{label}</span>
      {photos.length > 0 && (
        <ul className="photo-list">
          {photos.map((photo, i) => (
            <li key={photo.url}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="" />
              <Field
                label={`Caption ${i + 1}`}
                value={photo.caption ?? ""}
                onChange={(caption) => onChange(photos.map((p, j) => (j === i ? { ...p, caption } : p)))}
              />
              <RowTools items={photos} index={i} onChange={onChange} name={`photo ${i + 1}`} />
            </li>
          ))}
        </ul>
      )}
      <UploadButton label="Add photos" folder={folder} multiple onDone={(added) => onChange([...photos, ...added])} />
      {hint && <small>{hint}</small>}
    </div>
  );
}
