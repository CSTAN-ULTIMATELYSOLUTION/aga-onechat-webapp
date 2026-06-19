import { NextResponse } from "next/server";
import { searchKnowledge } from "@/lib/onechat/engine";
import { getEngineState } from "@/lib/onechat/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("query") ?? "";

  return NextResponse.json({
    query,
    results: searchKnowledge(getEngineState(), query),
  });
}
