"use client";

import { FormEvent, useMemo, useState } from "react";

type Conversation = {
  id: string;
  title: string;
  team: string;
  status: string;
  time: string;
  priority: "High" | "Normal";
  summary: string;
  messages: Message[];
};

type Message = {
  author: string;
  role: "agent" | "customer" | "system";
  body: string;
  time: string;
};

const conversations: Conversation[] = [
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
      {
        author: "Maya Chen",
        role: "customer",
        body: "We are ready to move, but legal needs the processor terms and the implementation dates in one place.",
        time: "09:18",
      },
      {
        author: "AGA",
        role: "system",
        body: "I found the latest DPA, the kickoff notes, and the deployment checklist. Suggested reply is ready.",
        time: "09:20",
      },
      {
        author: "You",
        role: "agent",
        body: "I will send the final packet today and hold the Tuesday kickoff slot for your implementation team.",
        time: "09:25",
      },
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
      {
        author: "Daniel",
        role: "customer",
        body: "Can you share the three-year model and the assumptions behind the support savings?",
        time: "10:04",
      },
      {
        author: "AGA",
        role: "system",
        body: "Pulled pricing notes, call transcript, and benchmark ranges from connected sources.",
        time: "10:06",
      },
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
      {
        author: "Priya",
        role: "customer",
        body: "Can OneChat draft the update and route it to the right regional leads?",
        time: "16:44",
      },
      {
        author: "AGA",
        role: "system",
        body: "Drafted an announcement, identified four owners, and flagged missing APAC coverage.",
        time: "16:46",
      },
    ],
  },
];

const sources = ["HubSpot", "Slack", "Drive", "Zendesk"];
const actions = [
  "Send contract packet",
  "Create kickoff agenda",
  "Assign implementation owner",
  "Schedule legal checkpoint",
];
const filters = ["Inbox", "Knowledge", "Automations", "Analytics"];

function Icon({
  name,
  className = "",
}: {
  name: "inbox" | "book" | "bolt" | "chart" | "send" | "spark" | "shield";
  className?: string;
}) {
  const paths = {
    inbox: "M4 5h16l-2 10H6L4 5Zm2 10c.7 2 1.8 3 3.5 3h5c1.7 0 2.8-1 3.5-3M8 9h8",
    book: "M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5v-15Zm0 0V20m4-13h6m-6 4h6",
    bolt: "M13 2 4 13h7l-2 9 9-12h-7l2-8Z",
    chart: "M4 19V5m0 14h16M8 16v-5m4 5V8m4 8v-9",
    send: "M4 12 20 4l-5 16-3-7-8-1Zm8 1 8-9",
    spark: "M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Zm6 11 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z",
    shield: "M12 3 5 6v5c0 4.2 2.8 7.6 7 9 4.2-1.4 7-4.8 7-9V6l-7-3Zm-3 8 2 2 4-4",
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState(conversations[0].id);
  const [activeFilter, setActiveFilter] = useState("Inbox");
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [draft, setDraft] = useState("");
  const [localMessages, setLocalMessages] = useState<Record<string, Message[]>>({});

  const visibleConversations = useMemo(() => {
    return conversations.filter(
      (conversation) => !priorityOnly || conversation.priority === "High",
    );
  }, [priorityOnly]);

  const selected =
    conversations.find((conversation) => conversation.id === selectedId) ??
    conversations[0];
  const thread = [...selected.messages, ...(localMessages[selected.id] ?? [])];

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();

    if (!trimmed) {
      return;
    }

    setLocalMessages((current) => ({
      ...current,
      [selected.id]: [
        ...(current[selected.id] ?? []),
        {
          author: "You",
          role: "agent",
          body: trimmed,
          time: "Now",
        },
      ],
    }));
    setDraft("");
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
              <h1 className="truncate text-base font-semibold tracking-normal text-[#101820]">
                AGA OneChat
              </h1>
              <p className="truncate text-xs font-medium text-[#697981]">
                Unified AI workspace for every team conversation
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            {filters.map((filter) => (
              <button
                key={filter}
                className={`h-9 rounded-md px-3 text-sm font-semibold transition ${
                  activeFilter === filter
                    ? "bg-[#0f8f8a] text-white shadow-sm"
                    : "text-[#5d6e76] hover:bg-[#edf4f3] hover:text-[#0c615e]"
                }`}
                onClick={() => setActiveFilter(filter)}
                type="button"
              >
                {filter}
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

        <div className="grid min-h-0 flex-1 grid-cols-1 bg-white shadow-sm lg:grid-cols-[76px_300px_minmax(0,1fr)_340px] lg:rounded-b-lg">
          <nav className="hidden border-r border-[#dce4e8] bg-[#fbfcfd] py-4 lg:block">
            <div className="flex flex-col items-center gap-3">
              {[
                ["Inbox", "inbox"],
                ["Knowledge", "book"],
                ["Automations", "bolt"],
                ["Analytics", "chart"],
              ].map(([label, icon]) => (
                <button
                  aria-label={label}
                  className={`grid size-11 place-items-center rounded-md transition ${
                    activeFilter === label
                      ? "bg-[#dff2ef] text-[#0d7773]"
                      : "text-[#7d8d94] hover:bg-[#eef4f6] hover:text-[#334249]"
                  }`}
                  key={label}
                  onClick={() => setActiveFilter(label)}
                  title={label}
                  type="button"
                >
                  <Icon className="size-5" name={icon as "inbox"} />
                </button>
              ))}
            </div>
          </nav>

          <aside className="border-b border-[#dce4e8] bg-[#fbfcfd] lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between border-b border-[#dce4e8] px-4 py-4">
              <div>
                <p className="text-xs font-bold uppercase text-[#74848b]">
                  {activeFilter}
                </p>
                <h2 className="text-lg font-semibold text-[#121c22]">
                  Today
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
                    selected.id === conversation.id
                      ? "border-[#0f8f8a] bg-white shadow-sm"
                      : "border-transparent bg-transparent hover:border-[#d9e4e7] hover:bg-white"
                  }`}
                  key={conversation.id}
                  onClick={() => setSelectedId(conversation.id)}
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
            <div className="flex items-start justify-between gap-4 border-b border-[#dce4e8] px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-xl font-semibold text-[#101820]">
                    {selected.title}
                  </h2>
                  <span className="rounded bg-[#edf4f3] px-2 py-1 text-xs font-bold text-[#0d7773]">
                    Live context
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#6b7b83]">
                  {selected.status} - {selected.team}
                </p>
              </div>
              <button
                className="hidden h-9 items-center gap-2 rounded-md bg-[#101820] px-3 text-sm font-semibold text-white transition hover:bg-[#263238] sm:flex"
                type="button"
              >
                <Icon className="size-4" name="spark" />
                Ask AGA anything
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#f8fafb] px-4 py-5 sm:px-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-4">
                {thread.map((message, index) => (
                  <div
                    className={`flex ${
                      message.role === "agent" ? "justify-end" : "justify-start"
                    }`}
                    key={`${message.author}-${message.time}-${index}`}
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

            <form
              className="border-t border-[#dce4e8] bg-white p-4"
              onSubmit={submitMessage}
            >
              <div className="mx-auto flex max-w-3xl items-end gap-3 rounded-md border border-[#cfdcdf] bg-[#fbfcfd] p-2 focus-within:border-[#0f8f8a] focus-within:ring-2 focus-within:ring-[#bce8e3]">
                <textarea
                  className="max-h-36 min-h-14 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 text-[#18252b] outline-none placeholder:text-[#89979d]"
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Ask AGA anything or write a reply..."
                  value={draft}
                />
                <button
                  className="flex h-10 shrink-0 items-center gap-2 rounded-md bg-[#0f8f8a] px-4 text-sm font-bold text-white transition hover:bg-[#0b7370] disabled:cursor-not-allowed disabled:bg-[#aacac8]"
                  disabled={!draft.trim()}
                  type="submit"
                >
                  <Icon className="size-4" name="send" />
                  Send
                </button>
              </div>
            </form>
          </section>

          <aside className="border-t border-[#dce4e8] bg-[#fbfcfd] lg:border-l lg:border-t-0">
            <div className="border-b border-[#dce4e8] px-5 py-4">
              <p className="text-xs font-bold uppercase text-[#74848b]">
                Context
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[#101820]">
                Suggested next actions
              </h2>
            </div>
            <div className="space-y-5 p-5">
              <section className="rounded-md border border-[#dce4e8] bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-[#0f8f8a]" name="shield" />
                  <h3 className="text-sm font-bold text-[#1d2a31]">
                    Account signal
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#5f6f77]">
                  {selected.summary}
                </p>
              </section>

              <section>
                <h3 className="text-sm font-bold text-[#1d2a31]">
                  Suggested next actions
                </h3>
                <div className="mt-3 grid gap-2">
                  {actions.map((action, index) => (
                    <button
                      className="flex items-center justify-between rounded-md border border-[#dce4e8] bg-white px-3 py-2 text-left text-sm font-semibold text-[#26343b] transition hover:border-[#0f8f8a] hover:text-[#0d7773]"
                      key={action}
                      type="button"
                    >
                      <span>{action}</span>
                      <span className="text-xs text-[#8a979d]">0{index + 1}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-sm font-bold text-[#1d2a31]">
                  Connected sources
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {sources.map((source) => (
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
