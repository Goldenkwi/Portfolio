import type { NextRequest } from "next/server";
import { isFlow, oauthGet, oauthLogout } from "@/src/features/auth/oauth";

type Context = { params: Promise<{ segments: string[] }> };

export async function GET(request: NextRequest, { params }: Context) {
  const segments = (await params).segments;
  const flow = segments.slice(0, 2).join("/");
  const action = segments[2];
  if (segments.length !== 3 || !isFlow(flow) || (action !== "start" && action !== "callback")) return new Response(null, { status: 404 });
  return oauthGet(request, flow, action);
}

export async function POST(request: NextRequest, { params }: Context) {
  const segments = (await params).segments;
  const flow = segments.slice(0, 2).join("/");
  if (segments.length !== 3 || !isFlow(flow) || segments[2] !== "logout") return new Response(null, { status: 404 });
  return oauthLogout(request, flow);
}
