"use client";

import * as React from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface ContactFormProps {
  /** WhatsApp number (international format, digits only). */
  whatsappNumber: string;
}

/**
 * Contact form — client component.
 *
 * On submit: builds a WhatsApp deep link via `buildWhatsAppContactUrl` with
 * the contact info prepended to the message, opens it in a new tab, and
 * shows a success toast. No server-side persistence (the message lives in
 * WhatsApp, which is the primary B2B inquiry channel).
 */
export function ContactForm({ whatsappNumber }: ContactFormProps) {
  const [name, setName] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const buildMessage = React.useCallback(() => {
    const lines: string[] = [];
    lines.push("Halo CV. Duta Engineering,");
    lines.push("");
    lines.push("Saya ingin menghubungi terkait kebutuhan engineering.");
    lines.push("");

    const contactLines: string[] = [];
    if (name.trim()) contactLines.push(`Nama: ${name.trim()}`);
    if (company.trim()) contactLines.push(`Perusahaan: ${company.trim()}`);
    if (email.trim()) contactLines.push(`Email: ${email.trim()}`);
    if (phone.trim()) contactLines.push(`Telepon: ${phone.trim()}`);
    if (contactLines.length > 0) {
      lines.push(...contactLines);
      lines.push("");
    }

    if (message.trim()) {
      lines.push("Pesan:");
      lines.push(message.trim());
      lines.push("");
    }

    lines.push("Mohon informasi lebih lanjut. Terima kasih.");
    return lines.join("\n");
  }, [name, company, email, phone, message]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    // Require either a message or any contact detail so we don't send an
    // empty inquiry to WhatsApp.
    const hasAny =
      name.trim() ||
      company.trim() ||
      email.trim() ||
      phone.trim() ||
      message.trim();
    if (!hasAny) {
      toast.error("Isi minimal satu field", {
        description: "Mohon isi nama, kontak, atau pesan sebelum mengirim.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const url = buildWhatsAppContactUrl(whatsappNumber, buildMessage());
      window.open(url, "_blank", "noopener,noreferrer");
      toast.success("Pesan dikirim via WhatsApp", {
        description: "Tim kami akan segera menghubungi Anda.",
      });
      // Clear the form after a successful send.
      setName("");
      setCompany("");
      setEmail("");
      setPhone("");
      setMessage("");
    } finally {
      // Small delay so the user perceives the "Mengirim..." state.
      setTimeout(() => setSubmitting(false), 400);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      aria-label="Form kontak"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-name">
            Nama <span className="text-amber-accent">*</span>
          </Label>
          <Input
            id="contact-name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama lengkap"
            maxLength={200}
            required
            autoComplete="name"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-company">Perusahaan</Label>
          <Input
            id="contact-company"
            name="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Nama perusahaan (opsional)"
            maxLength={200}
            autoComplete="organization"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@perusahaan.com"
            maxLength={200}
            autoComplete="email"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-phone">Telepon</Label>
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxxxx"
            maxLength={50}
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact-message">
          Pesan <span className="text-amber-accent">*</span>
        </Label>
        <Textarea
          id="contact-message"
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tuliskan kebutuhan Anda — spesifikasi, qty, aplikasi, deadline, dll."
          rows={5}
          maxLength={3000}
          required
        />
        <p className="text-xs text-muted-foreground">
          Form ini akan membuka WhatsApp dengan pesan yang sudah terisi otomatis.
        </p>
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="btn-industrial w-full bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)] disabled:opacity-50"
      >
        <Send className="size-4" aria-hidden="true" />
        {submitting ? "Mengirim..." : "Kirim via WhatsApp"}
      </Button>
    </form>
  );
}
