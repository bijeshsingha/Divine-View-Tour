import { NextResponse } from "next/server";
import { getAdminUsername, getAdminPassword, generateAdminToken, isAdminConfigured, SESSION_MAX_AGE } from "@/lib/adminAuth";

export async function POST(request) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json({ success: false, error: "Invalid username or password." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const { username, password } = body || {};

    const expectedUsername = getAdminUsername();
    const expectedPassword = getAdminPassword();

    if (typeof username !== "string" || username.trim() !== expectedUsername || password !== expectedPassword) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = await generateAdminToken();

    const response = NextResponse.json({
      success: true,
      message: "Admin authentication successful.",
    });

    response.cookies.set("dvt_admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });

    return response;
  } catch (err) {
    console.error("Admin login error:", err.message);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
