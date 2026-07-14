import nodemailer from "nodemailer";
import { env } from "../config/env.config";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

/**
 * Send an HTML email via SMTP.
 * If SMTP credentials are missing, logs the payload instead of failing (local-dev friendly).
 */
export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailOptions): Promise<void> {
  if (!env.SMTP_USER || !env.SMTP_PASS) {
    console.log("[SMTP Fallback] Email details:");
    console.log({ to, subject, html, from: env.SMTP_FROM });
    return;
  }

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    html,
  });
}

/**
 * Shared dark-themed email shell for Nexus transactional mail.
 */
export function emailCardHtml(options: {
  eyebrow?: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  footerNote?: string;
}): string {
  const {
    eyebrow = "Nexus",
    title,
    body,
    ctaLabel,
    ctaHref,
    footerNote = "If you didn’t expect this email, you can safely ignore it.",
  } = options;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#050505;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#050505;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#111111;border:1px solid #262626;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:28px 28px 8px 28px;">
              <p style="margin:0 0 12px 0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#22c55e;font-weight:600;">${eyebrow}</p>
              <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;color:#fafafa;font-weight:600;">${title}</h1>
              <p style="margin:0;font-size:15px;line-height:1.6;color:#a3a3a3;">${body}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px 8px 28px;" align="left">
              <a href="${ctaHref}" style="display:inline-block;background:#22c55e;color:#052e16;text-decoration:none;font-weight:700;font-size:14px;padding:12px 20px;border-radius:10px;">
                ${ctaLabel}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px 28px 28px;">
              <p style="margin:0 0 8px 0;font-size:12px;line-height:1.5;color:#737373;word-break:break-all;">
                Or paste this link in your browser:<br />
                <a href="${ctaHref}" style="color:#a3a3a3;">${ctaHref}</a>
              </p>
              <p style="margin:16px 0 0 0;font-size:12px;line-height:1.5;color:#525252;">${footerNote}</p>
            </td>
          </tr>
        </table>
        <p style="margin:20px 0 0 0;font-size:11px;color:#525252;">© Nexus — Collaborative workspace</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export default sendEmail;
