import { describe, expect, it } from "vitest";
import {
  addConversationMessage,
  createApiKey,
  createEngineSession,
  createInitialEngineState,
  getAnalytics,
  searchKnowledge,
} from "./engine";

describe("onechat engine", () => {
  it("creates a QR session with a scannable payload and expiry", () => {
    const state = createInitialEngineState();
    const session = createEngineSession(state, {
      now: new Date("2026-06-19T08:00:00.000Z"),
      randomId: () => "abc123",
    });

    expect(session.id).toBe("sess_abc123");
    expect(session.status).toBe("waiting_qr");
    expect(session.qrPayload).toContain("onechat://session/sess_abc123");
    expect(session.expiresAt).toBe("2026-06-19T08:05:00.000Z");
    expect(state.sessions).toHaveLength(1);
  });

  it("generates an API key value once while storing only its prefix and hash", () => {
    const state = createInitialEngineState();
    const apiKey = createApiKey(state, {
      label: "Local engine",
      now: new Date("2026-06-19T08:00:00.000Z"),
      randomId: () => "k1",
      randomSecret: () => "supersecret",
    });

    expect(apiKey.value).toBe("aga_live_k1_supersecret");
    expect(apiKey.record.keyPreview).toBe("aga_live...cret");
    expect(apiKey.record.secretHash).not.toContain("supersecret");
    expect(state.apiKeys).toHaveLength(1);
  });

  it("adds a user message and an assistant reply to the selected conversation", () => {
    const state = createInitialEngineState();
    const result = addConversationMessage(state, "sales", "Can you draft the ROI follow-up?");

    expect(result.conversation.messages.at(-2)?.body).toBe(
      "Can you draft the ROI follow-up?",
    );
    expect(result.assistantMessage.body).toContain("ROI");
    expect(result.assistantMessage.role).toBe("system");
  });

  it("searches connected knowledge sources by query", () => {
    const state = createInitialEngineState();
    const results = searchKnowledge(state, "billing");

    expect(results.map((item) => item.title)).toContain("Billing FAQ");
    expect(results.every((item) => item.snippet.length > 0)).toBe(true);
  });

  it("calculates analytics from current runtime state", () => {
    const state = createInitialEngineState();
    createEngineSession(state, {
      now: new Date("2026-06-19T08:00:00.000Z"),
      randomId: () => "abc123",
    });
    createApiKey(state, {
      label: "Local engine",
      now: new Date("2026-06-19T08:00:00.000Z"),
      randomId: () => "k1",
      randomSecret: () => "secret",
    });

    const analytics = getAnalytics(state);

    expect(analytics.openConversations).toBe(3);
    expect(analytics.priorityConversations).toBe(1);
    expect(analytics.activeSessions).toBe(1);
    expect(analytics.apiKeys).toBe(1);
  });
});
