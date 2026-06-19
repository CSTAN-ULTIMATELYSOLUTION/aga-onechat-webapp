import { NextResponse } from "next/server";
import { getEngineState } from "@/lib/onechat/store";

export async function GET() {
  return NextResponse.json({ conversations: getEngineState().conversations });
}
