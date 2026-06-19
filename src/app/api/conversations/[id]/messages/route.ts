import { NextResponse } from "next/server";
import { addConversationMessage } from "@/lib/onechat/engine";
import { getEngineState } from "@/lib/onechat/store";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { body?: string };

  try {
    const result = addConversationMessage(getEngineState(), id, body.body ?? "");
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to send message" },
      { status: 400 },
    );
  }
}
