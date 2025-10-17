import { client, setTokens } from "../../auth";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");

  if (!code) {
    return NextResponse.json({ error: "Code is missing" }, { status: 400 });
  }

  const exchanged = await client.exchange(code!, `${url.origin}/api/callback`);

  if (exchanged.err) {
    console.error("Token exchange error:", exchanged.err);
    return NextResponse.json(exchanged.err, { status: 400 });
  }

  await setTokens(exchanged.tokens.access, exchanged.tokens.refresh);

  // Redirect to the admin page after successful login
  return NextResponse.redirect(`${url.origin}/admin`);
}
