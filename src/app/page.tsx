"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type {
  ApiKeyRecord,
  Automation,
  Conversation,
  EngineSession,
  KnowledgeItem,
} from "@/lib/onechat/engine";

type Tab = "Inbox" | "Knowledge" | "Automations" | "Analytics";

type Analytics = {
  openConversations: number;
  priorityConversations: number;
  totalMessages: number;
  activeSessions: number;
  apiKeys: number;
  enabledAutomations: number;
  automationRuns: number;
};

type EngineSessionResponse = {
  session: EngineSession;
  qrCodeDataUrl: string;
};

type ApiKeyResponse = {
  apiKey: ApiKeyRecord;
  value: string;
  warning: string;
};

const tabs: Tab[] = ["Inbox", "Knowledge", "Automations", "Analytics"];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Inbox");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState("onboarding");
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [draft, setDraft] = useState("");
  const [knowledgeQuery, setKnowledgeQuery] = useState("billing");
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([]);
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [engineSession, setEngineSession] = useState<EngineSessionResponse | null>(
    null,
  );
  const [apiKeys, setApiKeys] = useState<ApiKeyRecord[]>([]);
  const [latestApiKey, setLatestApiKey] = useState<ApiKeyResponse | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState("Engine ready");

  async function refreshAnalytics() {
    const data = await fetchJson<{ analytics: Analytics }>("/api/analytics");
    setAnalytics(data.analytics);
  }

  async function refreshApiKeys() {
    const data = await fetchJson<{ apiKeys: ApiKeyRecord[] }>("/api/api-keys");
    setApiKeys(data.apiKeys);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      const [conversationData, analyticsData, apiKeyData, automationData] =
        await Promise.all([
          fetchJson<{ conversations: Conversation[] }>("/api/conversations"),
          fetchJson<{ analytics: Analytics }>("/api/analytics"),
          fetchJson<{ apiKeys: ApiKeyRecord[] }>("/api/api-keys"),
          fetchJson<{ automations: Automation[] }>("/api/automations"),
        ]);

      if (cancelled) {
        return;
      }

      setConversations(conversationData.conversations);
      setSelectedId((current) => {
        if (
          conversationData.conversations.some(
            (conversation) => conversation.id === current,
          )
        ) {
          return current;
        }

        return conversationData.conversations[0]?.id ?? "onboarding";
      });
      setAnalytics(analyticsData.analytics);
      setApiKeys(apiKeyData.apiKeys);
      setAutomations(automationData.automations);
    }

    void loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function search() {
      const data = await fetchJson<{ results: KnowledgeItem[] }>(
        `/api/knowledge?query=${encodeURIComponent(knowledgeQuery)}`,
      );

      if (!cancelled) {
        setKnowledge(data.results);
      }
    }

    void search();

    return () => {
      cancelled = true;
    };
  }, [knowledgeQuery]);

  const visibleConversations = useMemo(() => {
    return conversations.filter(
      (conversation) => !priorityOnly || conversation.priority === "High",
    );
  }, [conversations, priorityOnly]);

  const selected =
    conversations.find((conversation) => conversation.id === selectedId) ??
    conversations[0];

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();

    if (!selected || !body) {
      return;
    }

    setIsSending(true);
    setStatus("Sending message to engine...");

    try {
      const result = await fetchJson<{ conversation: Conversation }>(
        `/api/conversations/${selected.id}/messages`,
        {
          method: "POST",
          body: JSON.stringify({ body }),
        },
      );
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === selected.id ? result.conversation : conversation,
        ),
      );
      setDraft("");
      setStatus("Message sent. AGA generated a reply from connected context.");
      await refreshAnalytics();
    } finally {
      setIsSending(false);
    }
  }

  async function generateQrSession() {
    setStatus("Generating engine session QR...");
    const data = await fetchJson<EngineSessionResponse>("/api/engine/session", {
      method: "POST",
    });
    setEngineSession(data);
    setStatus("QR session generated. Scan it from the engine to claim the session.");
    await refreshAnalytics();
  }

  async function generateApiKey() {
    setStatus("Generating API key...");
    const data = await fetchJson<ApiKeyResponse>("/api/api-keys", {
      method: "POST",
      body: JSON.stringify({ label: "Local engine" }),
    });
    setLatestApiKey(data);
    await refreshApiKeys();
    await refreshAnalytics();
    setStatus("API key generated. Copy the full key now; it is only shown once.");
  }

  async function toggleAutomation(automation: Automation) {
    const data = await fetchJson<{ automation: Automation }>("/api/automations", {
      method: "PATCH",
      body: JSON.stringify({
        id: automation.id,
        enabled: !automation.enabled,
      }),
    });
    setAutomations((current) =>
      current.map((item) =>
        item.id === data.automation.id ? data.automation : item,
      ),
    );
    setStatus(
      `${data.automation.name} is now ${
        data.automation.enabled ? "enabled" : "paused"
      }.`,
    );
    await refreshAnalytics();
  }

  return (
    <main className="min-h-screen bg-[#f7f9fb] text-[#162127]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1540px] flex-col p-3 lg:p-4">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#dce4e8] bg-white px-4 shadow-sm lg:rounded-t-lg lg:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-9 place-items-center rounded-md bg-[#0f8f8a] text-sm font-black text-white">
              A
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-[#101820]">
                AGA OneChat
              </h1>
              <p className="truncate text-xs font-medium text-[#697981]">
                {status}
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`h-9 rounded-md px-3 text-sm font-semibold transition ${
                  activeTab === tab
                    ? "bg-[#0f8f8a] text-white shadow-sm"
                    : "text-[#5d6e76] hover:bg-[#edf4f3] hover:text-[#0c615e]"
                }`}
                onClick={() => setActiveTab(tab)}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>
          <button
            className={`flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold transition ${
              priorityOnly
                ? "border-[#e4a124] bg-[#fff7e8] text-[#8a5c05]"
                : "border-[#d7e1e5] bg-white text-[#52646d] hover:border-[#e4a124]"
            }`}
            onClick={() => setPriorityOnly((value) => !value)}
            type="button"
          >
            <span className="size-2 rounded-full bg-[#e7a11f]" />
            Priority
          </button>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 bg-white shadow-sm lg:grid-cols-[76px_300px_minmax(0,1fr)_360px] lg:rounded-b-lg">
          <nav className="hidden border-r border-[#dce4e8] bg-[#fbfcfd] py-4 lg:block">
            <div className="flex flex-col items-center gap-3">
              {tabs.map((tab) => (
                <button
                  aria-label={tab}
                  className={`grid size-11 place-items-center rounded-md text-sm font-black transition ${
                    activeTab === tab
                      ? "bg-[#dff2ef] text-[#0d7773]"
                      : "text-[#7d8d94] hover:bg-[#eef4f6] hover:text-[#334249]"
                  }`}
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  title={tab}
                  type="button"
                >
                  {tab.slice(0, 1)}
                </button>
              ))}
            </div>
          </nav>

          <aside className="border-b border-[#dce4e8] bg-[#fbfcfd] lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between border-b border-[#dce4e8] px-4 py-4">
              <div>
                <p className="text-xs font-bold uppercase text-[#74848b]">
                  {activeTab}
                </p>
                <h2 className="text-lg font-semibold text-[#121c22]">
                  {activeTab === "Inbox" ? "Today" : "Engine data"}
                </h2>
              </div>
              <span className="rounded-md bg-[#ecf6f5] px-2 py-1 text-xs font-bold text-[#0d7773]">
                {visibleConversations.length} open
              </span>
            </div>
            <div className="grid gap-2 p-3">
              {visibleConversations.map((conversation) => (
                <button
                  className={`rounded-md border p-3 text-left transition ${
                    selected?.id === conversation.id
                      ? "border-[#0f8f8a] bg-white shadow-sm"
                      : "border-transparent bg-transparent hover:border-[#d9e4e7] hover:bg-white"
                  }`}
                  key={conversation.id}
                  onClick={() => {
                    setSelectedId(conversation.id);
                    setActiveTab("Inbox");
                  }}
                  type="button"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#152228]">
                        {conversation.title}
                      </p>
                      <p className="text-xs font-medium text-[#718189]">
                        {conversation.team}
                      </p>
                    </div>
                    <span
                      className={`rounded px-1.5 py-1 text-[11px] font-bold ${
                        conversation.priority === "High"
                          ? "bg-[#fff3d8] text-[#916205]"
                          : "bg-[#edf2f4] text-[#61727a]"
                      }`}
                    >
                      {conversation.priority}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#66767e]">
                    {conversation.summary}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#7b8a91]">
                    <span>{conversation.status}</span>
                    <span>{conversation.time}</span>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <section className="flex min-h-[620px] min-w-0 flex-col">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#dce4e8] px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-xl font-semibold text-[#101820]">
                    {activeTab === "Inbox"
                      ? selected?.title ?? "Inbox"
                      : activeTab}
                  </h2>
                  <span className="rounded bg-[#edf4f3] px-2 py-1 text-xs font-bold text-[#0d7773]">
                    API backed
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#6b7b83]">
                  {activeTab === "Inbox" && selected
                    ? `${selected.status} - ${selected.team}`
                    : "Live route handlers running in this Next.js app"}
                </p>
              </div>
              <button
                className="h-9 rounded-md bg-[#101820] px-3 text-sm font-semibold text-white transition hover:bg-[#263238]"
                onClick={() => setActiveTab("Knowledge")}
                type="button"
              >
                Ask AGA anything
              </button>
            </div>

            {activeTab === "Inbox" && selected ? (
              <InboxPanel
                draft={draft}
                isSending={isSending}
                onDraftChange={setDraft}
                onSubmit={submitMessage}
                selected={selected}
              />
            ) : null}

            {activeTab === "Knowledge" ? (
              <KnowledgePanel
                knowledge={knowledge}
                query={knowledgeQuery}
                setQuery={setKnowledgeQuery}
              />
            ) : null}

            {activeTab === "Automations" ? (
              <AutomationPanel automations={automations} onToggle={toggleAutomation} />
            ) : null}

            {activeTab === "Analytics" ? (
              <AnalyticsPanel analytics={analytics} />
            ) : null}
          </section>

          <aside className="border-t border-[#dce4e8] bg-[#fbfcfd] lg:border-l lg:border-t-0">
            <div className="border-b border-[#dce4e8] px-5 py-4">
              <p className="text-xs font-bold uppercase text-[#74848b]">
                Engine
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[#101820]">
                Session and API access
              </h2>
            </div>
            <div className="space-y-5 p-5">
              <section className="rounded-md border border-[#dce4e8] bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-[#1d2a31]">
                    QR engine session
                  </h3>
                  <button
                    className="rounded-md bg-[#0f8f8a] px-3 py-2 text-xs font-bold text-white hover:bg-[#0b7370]"
                    onClick={generateQrSession}
                    type="button"
                  >
                    Generate QR
                  </button>
                </div>
                {engineSession ? (
                  <div className="mt-4 space-y-3">
                    <Image
                      alt="Engine session QR code"
                      className="mx-auto size-48 rounded-md border border-[#dce4e8] bg-white p-2"
                      height={192}
                      unoptimized
                      src={engineSession.qrCodeDataUrl}
                      width={192}
                    />
                    <div className="rounded-md bg-[#f7fafb] p-3 text-xs leading-5 text-[#5d6e76]">
                      <p>
                        <strong className="text-[#26343b]">Session:</strong>{" "}
                        {engineSession.session.id}
                      </p>
                      <p>
                        <strong className="text-[#26343b]">Expires:</strong>{" "}
                        {new Date(
                          engineSession.session.expiresAt,
                        ).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-[#63747c]">
                    Generate a QR code that carries a one-time engine session
                    payload.
                  </p>
                )}
              </section>

              <section className="rounded-md border border-[#dce4e8] bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-[#1d2a31]">
                    API key
                  </h3>
                  <button
                    className="rounded-md bg-[#101820] px-3 py-2 text-xs font-bold text-white hover:bg-[#263238]"
                    onClick={generateApiKey}
                    type="button"
                  >
                    Generate key
                  </button>
                </div>
                {latestApiKey ? (
                  <div className="mt-3 rounded-md border border-[#ead8b0] bg-[#fff9ed] p-3">
                    <p className="text-xs font-bold text-[#916205]">
                      Shown once
                    </p>
                    <code className="mt-2 block break-all text-xs leading-5 text-[#26343b]">
                      {latestApiKey.value}
                    </code>
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-[#63747c]">
                    Create a local engine key for API access. Stored keys are
                    hashed and shown later as previews only.
                  </p>
                )}
                <div className="mt-3 grid gap-2">
                  {apiKeys.map((apiKey) => (
                    <div
                      className="rounded-md bg-[#f7fafb] px-3 py-2"
                      key={apiKey.id}
                    >
                      <p className="text-sm font-bold text-[#26343b]">
                        {apiKey.label}
                      </p>
                      <p className="text-xs font-medium text-[#78878f]">
                        {apiKey.keyPreview}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-sm font-bold text-[#1d2a31]">
                  Connected sources
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {["HubSpot", "Slack", "Drive", "Zendesk"].map((source) => (
                    <div
                      className="rounded-md border border-[#dce4e8] bg-white px-3 py-3"
                      key={source}
                    >
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-[#0f8f8a]" />
                        <p className="text-sm font-bold text-[#26343b]">
                          {source}
                        </p>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#78878f]">
                        Synced
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function InboxPanel({
  draft,
  isSending,
  onDraftChange,
  onSubmit,
  selected,
}: {
  draft: string;
  isSending: boolean;
  onDraftChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  selected: Conversation;
}) {
  return (
    <>
      <div className="flex-1 overflow-y-auto bg-[#f8fafb] px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {selected.messages.map((message) => (
            <div
              className={`flex ${
                message.role === "agent" ? "justify-end" : "justify-start"
              }`}
              key={message.id}
            >
              <article
                className={`max-w-[82%] rounded-md border px-4 py-3 shadow-sm ${
                  message.role === "agent"
                    ? "border-[#0f8f8a] bg-[#e9f8f6]"
                    : message.role === "system"
                      ? "border-[#dce4e8] bg-white"
                      : "border-[#ead8b0] bg-[#fff9ed]"
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-bold text-[#42515a]">
                    {message.author}
                  </p>
                  <time className="text-[11px] font-semibold text-[#829098]">
                    {message.time}
                  </time>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#243239]">
                  {message.body}
                </p>
              </article>
            </div>
          ))}
        </div>
      </div>
      <form className="border-t border-[#dce4e8] bg-white p-4" onSubmit={onSubmit}>
        <div className="mx-auto flex max-w-3xl items-end gap-3 rounded-md border border-[#cfdcdf] bg-[#fbfcfd] p-2 focus-within:border-[#0f8f8a] focus-within:ring-2 focus-within:ring-[#bce8e3]">
          <textarea
            className="max-h-36 min-h-14 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 text-[#18252b] outline-none placeholder:text-[#89979d]"
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder="Ask AGA anything or write a reply..."
            value={draft}
          />
          <button
            className="flex h-10 shrink-0 items-center gap-2 rounded-md bg-[#0f8f8a] px-4 text-sm font-bold text-white transition hover:bg-[#0b7370] disabled:cursor-not-allowed disabled:bg-[#aacac8]"
            disabled={!draft.trim() || isSending}
            type="submit"
          >
            {isSending ? "Sending" : "Send"}
          </button>
        </div>
      </form>
    </>
  );
}

function KnowledgePanel({
  knowledge,
  query,
  setQuery,
}: {
  knowledge: KnowledgeItem[];
  query: string;
  setQuery: (value: string) => void;
}) {
  return (
    <div className="flex-1 overflow-y-auto bg-[#f8fafb] p-5">
      <div className="mx-auto max-w-3xl">
        <input
          className="h-11 w-full rounded-md border border-[#cfdcdf] bg-white px-3 text-sm font-medium outline-none focus:border-[#0f8f8a] focus:ring-2 focus:ring-[#bce8e3]"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search connected knowledge..."
          value={query}
        />
        <div className="mt-4 grid gap-3">
          {knowledge.map((item) => (
            <article
              className="rounded-md border border-[#dce4e8] bg-white p-4 shadow-sm"
              key={item.id}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-[#1d2a31]">{item.title}</h3>
                <span className="rounded bg-[#edf4f3] px-2 py-1 text-xs font-bold text-[#0d7773]">
                  {item.source}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#5f6f77]">
                {item.snippet}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#829098]">
                Updated {item.updatedAt}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function AutomationPanel({
  automations,
  onToggle,
}: {
  automations: Automation[];
  onToggle: (automation: Automation) => void;
}) {
  return (
    <div className="flex-1 overflow-y-auto bg-[#f8fafb] p-5">
      <div className="mx-auto grid max-w-3xl gap-3">
        {automations.map((automation) => (
          <article
            className="rounded-md border border-[#dce4e8] bg-white p-4 shadow-sm"
            key={automation.id}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-[#1d2a31]">
                  {automation.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#5f6f77]">
                  When {automation.trigger.toLowerCase()}, {automation.action.toLowerCase()}.
                </p>
                <p className="mt-3 text-xs font-semibold text-[#829098]">
                  {automation.runs} runs
                </p>
              </div>
              <button
                className={`h-9 rounded-md px-3 text-sm font-bold ${
                  automation.enabled
                    ? "bg-[#dff2ef] text-[#0d7773]"
                    : "bg-[#edf2f4] text-[#61727a]"
                }`}
                onClick={() => onToggle(automation)}
                type="button"
              >
                {automation.enabled ? "Enabled" : "Paused"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPanel({ analytics }: { analytics: Analytics | null }) {
  const cards = analytics
    ? [
        ["Open conversations", analytics.openConversations],
        ["Priority", analytics.priorityConversations],
        ["Messages", analytics.totalMessages],
        ["Active sessions", analytics.activeSessions],
        ["API keys", analytics.apiKeys],
        ["Enabled automations", analytics.enabledAutomations],
        ["Automation runs", analytics.automationRuns],
      ]
    : [];

  return (
    <div className="flex-1 overflow-y-auto bg-[#f8fafb] p-5">
      <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
        {cards.map(([label, value]) => (
          <article
            className="rounded-md border border-[#dce4e8] bg-white p-4 shadow-sm"
            key={label}
          >
            <p className="text-xs font-bold uppercase text-[#74848b]">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-[#101820]">{value}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
