// Server-side check of a reCAPTCHA v2 ("I'm not a robot") token with Google.
// The browser widget alone can be skipped by posting to the API directly; this confirms the token is real,
// unused (tokens are single-use, valid ~2 minutes) and was issued for one of our domains.
// Needs RECAPTCHA_SECRET_KEY (server only, never NEXT_PUBLIC_) from the same reCAPTCHA site as the site key.

const VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

export type RecaptchaResult = { ok: true } | { ok: false; reason: "missing-token" | "not-configured" | "invalid" | "unreachable" };

export async function verifyRecaptcha(token: unknown, remoteIp?: string | null): Promise<RecaptchaResult> {
    if (typeof token !== "string" || !token.trim()) return { ok: false, reason: "missing-token" };

    const secret = process.env.RECAPTCHA_SECRET_KEY;
    if (!secret) {
        // fail closed: without the secret nothing can be verified
        console.error("RECAPTCHA_SECRET_KEY is not set; contact form submissions are rejected");
        return { ok: false, reason: "not-configured" };
    }

    const params = new URLSearchParams({ secret, response: token });
    if (remoteIp) params.set("remoteip", remoteIp);

    try {
        const res = await fetch(VERIFY_URL, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params,
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return { ok: false, reason: "unreachable" };
        const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
        if (!data.success) {
            console.warn("reCAPTCHA rejected", data["error-codes"]);
            return { ok: false, reason: "invalid" };
        }
        return { ok: true };
    } catch (error) {
        console.error("reCAPTCHA verification failed", error);
        return { ok: false, reason: "unreachable" };
    }
}

// client IP for Google's check (first entry of x-forwarded-for on Vercel); optional
export const requestIp = (request: Request) =>
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null;
