import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "q-engine-ultra-secret-telemetry-key-2026"
);
const AUTH_COOKIE = "q_engine_session";

async function getRoleFromRequest(request: NextRequest): Promise<"ADMIN" | "STUDENT" | null> {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload.role === "ADMIN" ? "ADMIN" : "STUDENT";
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = await getRoleFromRequest(request);

  // 1. Protect all /admin routes
  if (pathname.startsWith("/admin")) {
    if (!role) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // 2. Protect Student Dashboard, Marks & Exam Papers
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/marks")) {
    if (!role) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/papers")) {
    if (!role) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  // 3. Student Login / Register pages
  if (pathname === "/login" || pathname === "/register") {
    if (role === "STUDENT") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/marks/:path*", "/papers/:path*", "/login", "/register"],
};
