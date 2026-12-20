import { NextRequest, NextResponse } from "next/server";

const WATCH_USER_AGENT =
  /Wear OS|WearOS|Tizen|Samsung.*Watch|HbbTV|watchOS|SmartWatch/i;

export function proxy(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/" &&
    WATCH_USER_AGENT.test(request.headers.get("user-agent") ?? "")
  ) {
    return NextResponse.redirect(new URL("/watch", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
