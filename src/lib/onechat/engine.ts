import { createHash, randomBytes, randomUUID } from "node:crypto";

export type MessageRole = "agent" | "customer" | "system";

export type Message = {
  id: string;
  author: string;
  role: MessageRole;
  body: string;
  time: string;
  createdAt: string;
};

export type Conversation = {
  id: string;
  title: string;
  team: string;
  status: string;
  time: string;
  priority: "High" | "Normal";
  summary: string;
  messages: Message[];
};

export type KnowledgeItem = {
  id: string;
  source: string;
  title: string;
  snippet: string;
  updatedAt: string;
  tags: string[];
};

export type EngineSession = {
  id: string;
  status: "waiting_qr" | "connected" | "expired";
  qrPayload: string;
  createdAt: string;
  expiresAt: string;
};

export type ApiKeyRecord = {
  id: string;
  label: string;
  keyPreview: string;
  secretHash: string;
  createdAt: string;
  lastUsedAt: string | null;
};

export type EngineState = {
  conversations: Conversation[];
  knowledge: KnowledgeItem[];
  sessions: EngineSession[];
  apiKeys: ApiKeyRecord[];
  automations: Automation[];
};

export type Automation = {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  runs: number;
};

type RandomOptions = {
  now?: Date;
  randomId?: () => string;
};

type ApiKeyOptions = RandomOptions & {
  label: string;
  randomSecret?: () => string;
};

const minute = 60 * 1000;

export function createInitialEngineState(): EngineState {
  return {
    conversations: [
      {
        id: "onboarding",
        title: "Customer onboarding",
        team: "Success",
        status: "Waiting on contract",
        time: "Today",
        priority: "High",
        summary:
          "New enterprise account needs a clean launch plan, contract checklist, and setup owner before Friday.",
        messages: [
          message("m1", "Maya Chen", "customer", "We are ready to move, but legal needs the processor terms and the implementation dates in one place.", "09:18"),
          message("m2", "AGA", "system", "I found the latest DPA, the kickoff notes, and the deployment checklist. Suggested reply is ready.", "09:20"),
          message("m3", "You", "agent", "I will send the final packet today and hold the Tuesday kickoff slot for your implementation team.", "09:25"),
        ],
      },
      {
        id: "sales",
        title: "Sales follow-up",
        team: "Revenue",
        status: "Proposal review",
        time: "Today",
        priority: "Normal",
        summary:
          "Prospect asked for ROI assumptions, user seat ramp, and procurement timeline after the demo.",
        messages: [
          message("m4", "Daniel", "customer", "Can you share the three-year model and the assumptions behind the support savings?", "10:04"),
          message("m5", "AGA", "system", "Pulled pricing notes, call transcript, and benchmark ranges from connected sources.", "10:06"),
        ],
      },
      {
        id: "ops",
        title: "Internal ops",
        team: "Operations",
        status: "Policy update",
        time: "Yesterday",
        priority: "Normal",
        summary:
          "Team needs a short announcement about weekend coverage and new escalation ownership.",
        messages: [
          message("m6", "Priya", "customer", "Can OneChat draft the update and route it to the right regional leads?", "16:44"),
          message("m7", "AGA", "system", "Drafted an announcement, identified four owners, and flagged missing APAC coverage.", "16:46"),
        ],
      },
    ],
    knowledge: [
      {
        id: "billing-faq",
        source: "Drive",
        title: "Billing FAQ",
        snippet:
          "Common payment failure steps, card retry language, invoice ownership, and escalation paths.",
        updatedAt: "2026-06-18",
        tags: ["billing", "payments", "support"],
      },
      {
        id: "roi-model",
        source: "HubSpot",
        title: "ROI model assumptions",
        snippet:
          "Three-year seat ramp, support deflection, adoption assumptions, and procurement timeline notes.",
        updatedAt: "2026-06-17",
        tags: ["sales", "roi", "proposal"],
      },
      {
        id: "ops-escalation",
        source: "Slack",
        title: "Weekend coverage policy",
        snippet:
          "Regional owner schedule, escalation channels, backup contacts, and announcement template.",
        updatedAt: "2026-06-16",
        tags: ["ops", "coverage", "policy"],
      },
      {
        id: "implementation",
        source: "Zendesk",
        title: "Implementation kickoff checklist",
        snippet:
          "Contract packet, DPA, kickoff agenda, launch timeline, owner map, and risk review.",
        updatedAt: "2026-06-19",
        tags: ["onboarding", "implementation", "contract"],
      },
    ],
    sessions: [],
    apiKeys: [],
    automations: [
      {
        id: "auto-follow-up",
        name: "Follow-up drafts",
        trigger: "Customer waits more than 2 hours",
        action: "Draft reply and notify owner",
        enabled: true,
        runs: 18,
      },
      {
        id: "auto-escalate",
        name: "Priority escalation",
        trigger: "High priority conversation is unresolved",
        action: "Create manager review task",
        enabled: true,
        runs: 7,
      },
      {
        id: "auto-source",
        name: "Source refresh",
        trigger: "New customer thread arrives",
        action: "Search connected knowledge",
        enabled: false,
        runs: 31,
      },
    ],
  };
}

export function createEngineSession(
  state: EngineState,
  options: RandomOptions = {},
): EngineSession {
  const now = options.now ?? new Date();
  const id = `sess_${safeId(options.randomId?.() ?? randomUUID())}`;
  const session: EngineSession = {
    id,
    status: "waiting_qr",
    qrPayload: `onechat://session/${id}?issued=${encodeURIComponent(now.toISOString())}`,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 5 * minute).toISOString(),
  };

  state.sessions.unshift(session);
  return session;
}

export function createApiKey(state: EngineState, options: ApiKeyOptions) {
  const now = options.now ?? new Date();
  const id = safeId(options.randomId?.() ?? randomUUID());
  const secret = options.randomSecret?.() ?? randomBytes(24).toString("base64url");
  const value = `aga_live_${id}_${secret}`;
  const record: ApiKeyRecord = {
    id: `key_${id}`,
    label: options.label.trim() || "Untitled key",
    keyPreview: `${value.slice(0, 8)}...${value.slice(-4)}`,
    secretHash: hashSecret(value),
    createdAt: now.toISOString(),
    lastUsedAt: null,
  };

  state.apiKeys.unshift(record);
  return { value, record };
}

export function addConversationMessage(
  state: EngineState,
  conversationId: string,
  body: string,
) {
  const conversation = state.conversations.find((item) => item.id === conversationId);

  if (!conversation) {
    throw new Error(`Conversation not found: ${conversationId}`);
  }

  const trimmed = body.trim();

  if (!trimmed) {
    throw new Error("Message body is required");
  }

  const now = new Date();
  const userMessage = message(
    `msg_${safeId(randomUUID())}`,
    "You",
    "agent",
    trimmed,
    "Now",
    now.toISOString(),
  );
  const assistantMessage = message(
    `msg_${safeId(randomUUID())}`,
    "AGA",
    "system",
    draftAssistantReply(conversation, trimmed),
    "Now",
    now.toISOString(),
  );

  conversation.messages.push(userMessage, assistantMessage);
  conversation.time = "Now";

  return { conversation, userMessage, assistantMessage };
}

export function searchKnowledge(state: EngineState, query: string): KnowledgeItem[] {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return state.knowledge;
  }

  return state.knowledge.filter((item) =>
    [item.title, item.snippet, item.source, ...item.tags]
      .join(" ")
      .toLowerCase()
      .includes(normalized),
  );
}

export function getAnalytics(state: EngineState) {
  const messages = state.conversations.reduce(
    (total, conversation) => total + conversation.messages.length,
    0,
  );
  const enabledAutomations = state.automations.filter(
    (automation) => automation.enabled,
  ).length;

  return {
    openConversations: state.conversations.length,
    priorityConversations: state.conversations.filter(
      (conversation) => conversation.priority === "High",
    ).length,
    totalMessages: messages,
    activeSessions: state.sessions.filter(
      (session) => session.status === "waiting_qr" || session.status === "connected",
    ).length,
    apiKeys: state.apiKeys.length,
    enabledAutomations,
    automationRuns: state.automations.reduce(
      (total, automation) => total + automation.runs,
      0,
    ),
  };
}

function message(
  id: string,
  author: string,
  role: MessageRole,
  body: string,
  time: string,
  createdAt = "2026-06-19T00:00:00.000Z",
): Message {
  return { id, author, role, body, time, createdAt };
}

function draftAssistantReply(conversation: Conversation, body: string): string {
  const text = `${conversation.title} ${conversation.summary} ${body}`.toLowerCase();

  if (text.includes("roi") || text.includes("proposal")) {
    return "I drafted a concise ROI follow-up with the three-year assumptions, support savings, seat ramp, and procurement timeline.";
  }

  if (text.includes("contract") || text.includes("onboarding")) {
    return "I prepared the contract packet response with the DPA, kickoff agenda, implementation owner, and launch timeline.";
  }

  if (text.includes("ops") || text.includes("policy")) {
    return "I drafted the ops announcement and routed it to the regional owners with the escalation path attached.";
  }

  return "I drafted a reply using the connected sources and highlighted the next best action for the owner.";
}

function hashSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

function safeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
}
