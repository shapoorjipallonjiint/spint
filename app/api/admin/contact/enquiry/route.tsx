import * as React from "react";

import connectDB from "@/lib/mongodb";
import Enquiry from "@/app/models/Enquiry";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/verifyAdmin";
import { EnquiryEmail } from "@/app/templates/EnquiryEmail";
import { resend } from "@/lib/resend";
import { requestIp, verifyRecaptcha } from "@/lib/verifyRecaptcha";

// contact form fields: required, trimmed, with a max length (the form's subject select sends one of SUBJECTS)
const FIELD_LIMITS = { name: 100, email: 254, organization: 150, country: 100, subject: 50, message: 5000 } as const;
type EnquiryField = keyof typeof FIELD_LIMITS;
const SUBJECTS = ["general", "partnership", "support"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
    let raw: Record<string, unknown>;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ success: false, message: "Invalid request" }, { status: 400 });
    }

    // 1. captcha, checked with Google before anything is saved or emailed
    const captcha = await verifyRecaptcha(raw?.captchaToken, requestIp(request));
    if (!captcha.ok) {
        const message =
            captcha.reason === "not-configured" || captcha.reason === "unreachable"
                ? "We could not verify the captcha right now. Please try again later."
                : "Captcha verification failed. Please tick “I'm not a robot” again.";
        const status = captcha.reason === "not-configured" || captcha.reason === "unreachable" ? 503 : 400;
        return NextResponse.json({ success: false, message }, { status });
    }

    // 2. fields
    const body = {} as Record<EnquiryField, string>;
    for (const field of Object.keys(FIELD_LIMITS) as EnquiryField[]) {
        const value = typeof raw[field] === "string" ? (raw[field] as string).trim() : "";
        if (!value) return NextResponse.json({ success: false, message: `Please fill in the ${field} field.` }, { status: 400 });
        if (value.length > FIELD_LIMITS[field]) {
            return NextResponse.json({ success: false, message: `The ${field} field is too long.` }, { status: 400 });
        }
        body[field] = value;
    }
    if (!EMAIL_PATTERN.test(body.email)) {
        return NextResponse.json({ success: false, message: "Please enter a valid email address." }, { status: 400 });
    }
    if (!SUBJECTS.includes(body.subject)) {
        return NextResponse.json({ success: false, message: "Please choose a subject." }, { status: 400 });
    }

    const emailReactNode = (
        <EnquiryEmail
            name={body.name}
            email={body.email}
            organization={body.organization}
            country={body.country}
            subject={body.subject}
            message={body.message}
        />
    );

    try {
        await connectDB();

        const enquiry = await Enquiry.create({
            name: body.name,
            email: body.email,
            organization: body.organization,
            country: body.country,
            subject: body.subject,
            message: body.message,
        });

        try {
            await resend.emails.send({
                from: "SP International <onboarding@resend.dev>",
                to: ["shapoorjipallonjiint@gmail.com"],
                replyTo: body.email,
                subject: `New Enquiry: ${body.subject}`,
                react: emailReactNode,
            });
        } catch (emailError) {
            console.error("Email sending failed", emailError);
        }

        return NextResponse.json(
            {
                success: true,
                message: "Thank you, we will get back to you soon",
                data: enquiry,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error sending message", error);

        return NextResponse.json({ success: false, message: "Error sending message" }, { status: 500 });
    }
}

// admin only (the CMS Enquiries page): enquiries contain personal data (names, emails, messages)
export async function GET(req: NextRequest) {
    try {
        const isAdmin = await verifyAdmin(req);
        if (!isAdmin) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }
        await connectDB();
        const enquiry = await Enquiry.find();
        if (!enquiry) {
            return NextResponse.json({ message: "No enquiry found" }, { status: 404 });
        }
        return NextResponse.json({ data: enquiry }, { status: 200 });
    } catch {
        return NextResponse.json({ message: "Error fetching enquiry" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        await connectDB();
        const isAdmin = await verifyAdmin(req);
        if (!isAdmin) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }
        const { id } = await req.json();
        const enquiry = await Enquiry.findByIdAndDelete(id);
        if (!enquiry) {
            return NextResponse.json({ message: "Enquiry not found" }, { status: 404 });
        }
        return NextResponse.json({ message: "Enquiry deleted successfully" }, { status: 200 });
    } catch {
        return NextResponse.json({ message: "Error deleting enquiry" }, { status: 500 });
    }
}
