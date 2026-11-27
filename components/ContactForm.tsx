"use client";

import { useEffect, useRef, useState } from "react";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };
const PREFILL_CONTACT = "portfolio:prefill-contact";

/**
 * Sends through FormSubmit (formsubmit.co): free, no server or API key, works on GitHub Pages and Vercel alike.
 * The very first message triggers a one-time "activate this form" email to the owner.
 */
export function ContactForm({ to }: { to: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [message, setMessage] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      setState({ kind: "idle" });
      setTimeout(() => box.current?.focus({ preventScroll: true }), 600);
    };
    window.addEventListener(PREFILL_CONTACT, onPrefill);
    return () => window.removeEventListener(PREFILL_CONTACT, onPrefill);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data._honey) return; // bots fill the hidden field
    setState({ kind: "sending" });
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          company: data.company,
          message: data.message,
          _subject: `Portfolio message from ${data.name}${data.company ? ` (${data.company})` : ""}`,
          _replyto: data.email,
          _template: "table",
          _captcha: "false",
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      if (!res.ok || String(body.success) !== "true") throw new Error(body.message ?? "");
      form.reset();
      setMessage("");
      setState({ kind: "sent" });
    } catch {
      setState({ kind: "error", message: `The message didn't go through. Email me directly at ${to}.` });
    }
  }

  if (state.kind === "sent") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6" role="status">
        <p className="text-lg font-semibold text-ink">Message sent.</p>
        <p className="mt-1 text-ink/85">I'll reply to the email you gave.</p>
        <button type="button" className="link mt-4 text-sm font-medium" onClick={() => setState({ kind: "idle" })}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line bg-surface p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" autoComplete="name" />
        <Field label="Company" name="company" autoComplete="organization" required={false} />
      </div>
      <Field label="Work email" name="email" type="email" autoComplete="email" />
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-ink">
          Message
        </label>
        <textarea
          ref={box}
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="The role, the team, and a good time to talk."
          className="mt-1.5 w-full rounded-lg border border-line bg-paper px-3 py-2 text-base text-ink placeholder:text-muted/70"
        />
      </div>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button
        type="submit"
        disabled={state.kind === "sending"}
        className="rounded-lg bg-ink px-5 py-2.5 font-medium text-paper transition-colors hover:bg-cobalt disabled:opacity-60"
      >
        {state.kind === "sending" ? "Sending…" : "Send message"}
      </button>
      {state.kind === "error" && (
        <p className="text-sm text-saffron" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required = true,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-ink">
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        maxLength={200}
        autoComplete={autoComplete}
        className="mt-1.5 w-full rounded-lg border border-line bg-paper px-3 py-2 text-base text-ink"
      />
    </div>
  );
}
