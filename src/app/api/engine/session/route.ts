import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { createEngineSession } from "@/lib/onechat/engine";
import { getEngineState } from "@/lib/onechat/store";

export async function POST() {
  const session = createEngineSession(getEngineState());
  const qrCodeDataUrl = await QRCode.toDataURL(session.qrPayload, {
    margin: 1,
    width: 320,
    color: {
      dark: "#0f8f8a",
      light: "#ffffff",
    },
  });

  return NextResponse.json({ session, qrCodeDataUrl });
}
