import { NextResponse, type NextRequest } from "next/server";

/**
 * Optional HTTP Basic Auth gate (Next.js 16 proxy, formerly middleware).
 * Enabled only when APP_BASIC_AUTH_USER and APP_BASIC_AUTH_PASSWORD are set on the server.
 */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function proxy(request: NextRequest) {
  const user = process.env.APP_BASIC_AUTH_USER;
  const pass = process.env.APP_BASIC_AUTH_PASSWORD;
  if (!user || !pass) return NextResponse.next();
  if (request.nextUrl.pathname === "/api/health") return NextResponse.next();

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const [u, ...rest] = atob(header.slice(6)).split(":");
      if (safeEqual(u, user) && safeEqual(rest.join(":"), pass)) return NextResponse.next();
    } catch {
      /* malformed header: fall through to 401 */
    }
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Pay-Mex-Bitinvestment", charset="UTF-8"' } });
}

export const config = { matcher: ["/((?!_next/static|_next/image|brand/|icon.png|apple-icon.png).*)"] };
