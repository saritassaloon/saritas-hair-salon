import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { name, phone, email, service, date, time, message, status } = body;

    const subject = status
      ? `Booking ${status.toUpperCase()} - Sarita’s Hair Salon`
      : "New Appointment Booking - Sarita’s Hair Salon";

    await resend.emails.send({
      from: "Sarita Salon <onboarding@resend.dev>",
      to: process.env.ADMIN_EMAIL as string,
      subject,
      html: `
        <h2>${status ? "Booking Status Update" : "New Appointment Request"}</h2>
        <p><b>Status:</b> ${status || "pending"}</p>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email || "-"}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Service:</b> ${service}</p>
        <p><b>Date:</b> ${date}</p>
        <p><b>Time:</b> ${time}</p>
        <p><b>Message:</b> ${message || "-"}</p>
      `,
    });

    if (email) {
      await resend.emails.send({
        from: "Sarita Salon <onboarding@resend.dev>",
        to: email,
        subject,
        html: `
          <h2>Sarita’s Hair Salon Appointment</h2>
          <p>Hello ${name},</p>
          <p>Your appointment status is: <b>${status || "pending"}</b></p>
          <p><b>Service:</b> ${service}</p>
          <p><b>Date:</b> ${date}</p>
          <p><b>Time:</b> ${time}</p>
          <p>If you have questions, please call 240-478-5945.</p>
        `,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json(
      { success: false, error: "Email failed" },
      { status: 500 }
    );
  }
}