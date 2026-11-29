import nodemailer from 'nodemailer';

// Every website form is delivered here.
export const FORM_RECIPIENT = 'info@al-madinah.org.uk';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Rejects oversized submissions (any text field over `max` characters).
export function hasOversizedField(data: Record<string, unknown>, max = 5000): boolean {
  return Object.values(data).some((v) => typeof v === 'string' && v.length > max);
}

// Honeypot filled in, or submitted faster than a human could (< 3 seconds).
export function looksLikeBot(website?: string, loadedAt?: number): boolean {
  if (website) return true;
  return Boolean(loadedAt && Date.now() - loadedAt < 3000);
}

// Simple two-column table email used by the contact, subscribe and Gift Aid forms.
export function detailsEmailHtml(title: string, rows: [string, string | undefined][]): string {
  const body = rows
    .filter(([, value]) => value)
    .map(
      ([label, value], i) =>
        `<tr${i % 2 ? ' style="background: #f9f9f9;"' : ''}><td style="padding: 6px 12px; font-weight: bold; width: 160px; vertical-align: top;">${escapeHtml(label)}</td><td style="padding: 6px 12px; white-space: pre-wrap;">${escapeHtml(value!)}</td></tr>`
    )
    .join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1b5e3f; border-bottom: 2px solid #1b5e3f; padding-bottom: 10px;">${escapeHtml(title)}</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">${body}</table>
      <p style="margin-top: 20px; font-size: 12px; color: #888;">
        This was submitted via the Al-Madinah Institute website.
      </p>
    </div>
  `;
}

export async function sendSiteEmail({ subject, replyTo, html }: { subject: string; replyTo?: string; html: string }) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: FORM_RECIPIENT,
    replyTo,
    subject,
    html,
  });
}
