import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const { to, subject, summary } = await req.json();
    if (!to || !summary) {
      return NextResponse.json({ error: "Recipients and summary required" }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to,
      subject: subject || "Meeting Summary",
      text: summary,
      html: `<pre>${summary}</pre>`,
    });

    return NextResponse.json({ ok: true, messageId: info.messageId });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
