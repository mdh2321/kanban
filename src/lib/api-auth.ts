import { NextRequest, NextResponse } from "next/server";

export function validateApiKey(request: NextRequest): NextResponse | null {
  const apiKey = request.headers.get("x-api-key");
  const validKeys = [
    process.env.API_KEY,
    process.env.SYNC_API_KEY,
  ].filter(Boolean);

  if (validKeys.length === 0) {
    // No API keys configured — reject all external requests
    return NextResponse.json({ error: "API keys not configured" }, { status: 500 });
  }

  if (!apiKey || !validKeys.includes(apiKey)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null; // Auth passed
}
