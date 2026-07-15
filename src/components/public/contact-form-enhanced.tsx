"use client";

import * as React from "react";
import { Send, MessageCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface ContactFormEnhancedProps {
  /** WhatsApp number (international format, digits only). */
  whatsappNumber: string;
  /** Company email for mailto link. */
  companyEmail: string;
}

type Channel = "whatsapp" | "email";

/**
 * Enhanced contact form with tab toggle between WhatsApp and Email channels.
 */
export function ContactFormEnhanced({
  whatsappNumber,
  companyEmail,
}: ContactFormEnhancedProps) {
  const [channel, setChannel] = React.useState<Channel>("whatsapp");
  const [name, setName] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const buildWhatsAppMessage = React.useCallback(() => {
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

  const buildEmailBody = React.useCallback(() => {
    const lines: string[] = [];
    lines.push("Halo CV. Duta Engineering,");
    lines.push("");
    lines.push("Saya ingin menghubungi terkait kebutuhan engineering.");
    lines.push("");

    const contactLines: string[] = [];
    if (name.trim()) contactLines.push(`Nama: ${name.trim()}`);
    if (company.trim()) contactLines.push(`Perusahaan: ${company.trim()}`);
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
  }, [name, company, phone, message]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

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

    if (channel === "email" && !email.trim()) {
      toast.error("Email wajib diisi", {
        description: "Mohon isi alamat email Anda untuk kirim via Email.",
      });
      return;
    }

    setSubmitting(true);
    try {
      if (channel === "whatsapp") {
        const url = buildWhatsAppContactUrl(
          whatsappNumber,
          buildWhatsAppMessage()
        );
        window.open(url, "_blank", "noopener,noreferrer");
        toast.success("Pesan dikirim via WhatsApp", {
          description: "Tim kami akan segera menghubungi Anda.",
        });
      } else {
        const mailSubject = encodeURIComponent(
          subject.trim() || `Inquiry dari ${name.trim() || "Pelanggan"}`
        );
        const mailBody = encodeURIComponent(buildEmailBody());
        const mailtoUrl = `mailto:${companyEmail}?subject=${mailSubject}&body=${mailBody}`;
        window.open(mailtoUrl, "_blank");
        toast.success("Email client dibuka", {
          description: "Pesan sudah diisi otomatis. Silakan kirim dari email client Anda.",
        });
      }

      // Clear the form after a successful send.
      setName("");
      setCompany("");
      setEmail("");
      setPhone("");
      setMessage("");
      setSubject("");
    } finally {
      setTimeout(() => setSubmitting(false), 400);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Channel toggle */}
      <div className="flex rounded-lg border border-border p-1">
        <button
          type="button"
          onClick={() => setChannel("whatsapp")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
            channel === "whatsapp"
              ? "bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
          aria-pressed={channel === "whatsapp"}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Via WhatsApp
        </button>
        <button
          type="button"
          onClick={() => setChannel("email")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
            channel === "email"
              ? "bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
          aria-pressed={channel === "email"}
        >
          <Mail className="size-4" aria-hidden="true" />
          Via Email
        </button>
      </div>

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
            <Label htmlFor="contact-email">
              Email{" "}
              {channel === "email" && (
                <span className="text-amber-accent">*</span>
              )}
            </Label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@perusahaan.com"
              maxLength={200}
              autoComplete="email"
              required={channel === "email"}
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

        {/* Subject field — only visible for email channel */}
        {channel === "email" && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="contact-subject">Subjek Email</Label>
            <Input
              id="contact-subject"
              name="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Misal: Inquiry Mechanical Seal"
              maxLength={200}
            />
          </div>
        )}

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
            {channel === "whatsapp"
              ? "Form ini akan membuka WhatsApp dengan pesan yang sudah terisi otomatis."
              : "Form ini akan membuka email client dengan pesan yang sudah terisi otomatis."}
          </p>
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="btn-industrial w-full bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)] disabled:opacity-50"
        >
          {channel === "whatsapp" ? (
            <>
              <MessageCircle className="size-4" aria-hidden="true" />
              {submitting ? "Mengirim..." : "Kirim via WhatsApp"}
            </>
          ) : (
            <>
              <Mail className="size-4" aria-hidden="true" />
              {submitting ? "Membuka..." : "Kirim via Email"}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
