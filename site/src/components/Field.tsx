import { useId } from "react";

const BOX =
  "mt-2 w-full rounded-xl border border-line-strong bg-paper/60 px-4 py-3 text-base text-ink placeholder:text-ink-4 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-600/15";

function Label({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="text-sm font-medium text-ink">
      {label}
      {required && <span className="text-brand-700"> *</span>}
    </span>
  );
}

/* A labelled text box, shared by the contact form, Book a call and the project planner. */
export function Field({ label, ...input }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="mb-5 block">
      <Label label={label} required={input.required} />
      <input {...input} className={BOX} />
    </label>
  );
}

export function TextArea({ label, hint, ...area }: { label: string; hint?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const hintId = useId();
  return (
    <div className="mb-5">
      <label className="block">
        <Label label={label} required={area.required} />
        <textarea {...area} aria-describedby={hint ? hintId : undefined} className={`${BOX} resize-y`} />
      </label>
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm text-ink-3">
          {hint}
        </p>
      )}
    </div>
  );
}

/* Spam trap: hidden from people, bots fill it in. */
export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <input
      type="text"
      name="website"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="absolute -left-[9999px] h-0 w-0 opacity-0"
    />
  );
}
