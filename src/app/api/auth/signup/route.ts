import { NextResponse } from "next/server";
import { createUser, findUserByEmail } from "@/lib/server/users";
import { isUniqueViolation } from "@/lib/server/db-errors";
import { createAuthToken } from "@/lib/server/auth-tokens";
import { sendVerificationEmail, appOrigin } from "@/lib/server/email";
import { logActivity, clientIp } from "@/lib/server/activity-log";
import { isValidEmail, isValidPhone, PASSWORD_MIN_LENGTH } from "@/lib/validation";
import { readAuthBody } from "@/lib/server/auth-request";
import { getPool } from "@/lib/server/db";
import { resolveLoginIdentifier } from "@/lib/server/login-identifier";
import { checkRateLimit } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const input = await readAuthBody(request);
  if (!input.ok) return input.response;
  const { body } = input;

  const ip = clientIp(request) ?? "unknown";
  const rl = await checkRateLimit(`signup:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.ok) return rl.response;

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const phone = body.phone?.trim() ?? "";
  const password = body.password ?? "";

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 },
    );
  }
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (!isValidPhone(phone)) {
    return NextResponse.json(
      { error: "Please enter a valid phone number." },
      { status: 400 },
    );
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return NextResponse.json(
      { error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.` },
      { status: 400 },
    );
  }
  const identifier = await resolveLoginIdentifier(getPool(), email);
  if (identifier.aliasUserId || await findUserByEmail(email)) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 },
    );
  }

  let user;
  try {
    user = await createUser(name, email, phone, password);
  } catch (err) {
    // Two signups for the same email can both clear the check above and race to
    // INSERT; the users.email UNIQUE index is the real guard. Report it the same
    // way rather than 500-ing the loser.
    if (isUniqueViolation(err)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }
    throw err;
  }

  await logActivity({
    userId: user.id,
    action: "user.signup",
    entityType: "user",
    entityId: user.id,
    ipAddress: clientIp(request),
  });

  // The account exists but is unverified — no session is issued. Login stays
  // blocked until the verification link is clicked (plan.md §24).
  try {
    const token = await createAuthToken("email_verification", user.id);
    await sendVerificationEmail(
      user.email,
      user.name,
      `${appOrigin()}/api/auth/verify-email?token=${token}`,
    );
  } catch (err) {
    console.error("signup: verification email failed", err);
    return NextResponse.json(
      {
        error:
          "Your account was created, but we couldn't send the verification email. Try resending it in a minute.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json(
    { ok: true, requiresVerification: true, email: user.email },
    { status: 201 },
  );
}
