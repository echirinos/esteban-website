"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

type AskMessage = {
  role: "user" | "assistant";
  content: string;
  provider?: string;
  sources?: string[];
  setup?: string;
};

type AskResponse = {
  answer?: string;
  error?: string;
  provider?: string;
  sources?: string[];
  setup?: string;
};

type AskEstebanChatProps = {
  variant?: "classic" | "lab" | "home";
  className?: string;
};

const askEstebanPrompts = [
  {
    label: "30-second summary",
    question: "Give me the 30-second summary of Esteban's background.",
  },
  {
    label: "Stripe & Privy",
    question: "What is Esteban building at Stripe and Privy?",
  },
  {
    label: "Pickleball & True Rank exit",
    question:
      "Tell me about True Rank (sold to CourtReserve), CourtYap, and CourtLink.",
  },
  {
    label: "Coinbase impact",
    question: "Summarize his Coinbase work with concrete metrics.",
  },
  {
    label: "Technical depth",
    question: "How technical is Esteban?",
  },
  {
    label: "Education & businesses",
    question:
      "Tell me about his education and businesses like Klear Sky Roofing.",
  },
];

const initialAssistantMessage: AskMessage = {
  role: "assistant",
  content:
    "Hi — ask me anything about Esteban’s work at **Stripe**, **Privy**, and **Coinbase**, selling **True Rank to CourtReserve**, his pickleball apps (**CourtYap**, **CourtLink**), or **Klear Sky Roofing** & **QuikBuild**.",
  sources: ["Platform Work", "Build Log"],
};

const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

const pendingStages = [
  "Checking Esteban’s background...",
  "Pulling metrics and project details...",
  "Writing answer...",
];

function PendingStatus() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStage((current) => Math.min(current + 1, pendingStages.length - 1));
    }, 1500);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <p className="m3-chat-pending">
      <span className="m3-chat-dot" aria-hidden="true" />
      <span>{pendingStages[stage]}</span>
    </p>
  );
}

function renderInlineMarkdown(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

function MessageBody({
  content,
  compact = false,
}: {
  content: string;
  compact?: boolean;
}) {
  const blocks: ReactNode[] = [];
  const lines = content.split(/\r?\n/);
  let bullets: string[] = [];
  let key = 0;

  const flushBullets = () => {
    if (!bullets.length) return;
    blocks.push(
      <ul key={`list-${key++}`} className="space-y-1.5">
        {bullets.map((item, index) => (
          <li key={index} className="flex gap-2.5">
            <span
              aria-hidden="true"
              className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-55"
            />
            <span>{renderInlineMarkdown(item)}</span>
          </li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);

    if (bulletMatch) {
      bullets.push(bulletMatch[1]);
      continue;
    }

    flushBullets();

    if (line) {
      blocks.push(<p key={`text-${key++}`}>{renderInlineMarkdown(line)}</p>);
    }
  }

  flushBullets();

  return (
    <div
      className={cx(
        "space-y-2 leading-relaxed",
        compact ? "mt-1.5 text-xs" : "text-[0.96rem]",
      )}
    >
      {blocks}
    </div>
  );
}

async function readAskResponse(response: Response): Promise<AskResponse> {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const data = (await response.json().catch(() => null)) as AskResponse | null;

    if (!data) {
      throw new Error("Ask Esteban received an unreadable response.");
    }

    return data;
  }

  const text = await response.text().catch(() => "");
  const cleanText = text.trim();

  if (
    response.status === 504 ||
    /timeout|FUNCTION_INVOCATION_TIMEOUT/i.test(cleanText)
  ) {
    throw new Error(
      "That took too long to answer. Try again or ask a shorter question.",
    );
  }

  throw new Error(
    cleanText.split("\n")[0] ||
      `Ask Esteban is unavailable. HTTP ${response.status}.`,
  );
}

export function AskEstebanChat({
  variant = "classic",
  className,
}: AskEstebanChatProps) {
  const inputId = useId();
  const isLab = variant === "lab";
  const isHome = variant === "home";
  const isClassic = variant === "classic";
  const [messages, setMessages] = useState<AskMessage[]>([
    initialAssistantMessage,
  ]);
  const [input, setInput] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const messageListRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const hasConversation = messages.length > 1;

  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isPending]);

  const submitQuestion = async (question: string) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isPending) return;

    const nextMessages: AskMessage[] = [
      ...messages,
      { role: "user", content: trimmedQuestion },
    ];

    setMessages(nextMessages);
    setInput("");
    setIsPending(true);

    try {
      const response = await fetch("/api/ask-esteban", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });

      const data = await readAskResponse(response);

      if (!response.ok || !data.answer) {
        throw new Error(data.error || "Ask Esteban is unavailable.");
      }

      const answer = data.answer;

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: "assistant",
          content: answer,
          provider: data.provider,
          sources: data.sources,
          setup: data.setup,
        },
      ]);
    } catch (error) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Ask Esteban could not answer right now.",
        },
      ]);
    } finally {
      setIsPending(false);
      textareaRef.current?.focus();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuestion(input);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitQuestion(input);
    }
  };

  const handleReset = () => {
    if (isPending) return;
    setMessages([initialAssistantMessage]);
    setInput("");
    textareaRef.current?.focus();
  };

  const handleCopy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((current) => (current === index ? null : current));
      }, 1800);
    } catch {
      // Ignore clipboard permission failures.
    }
  };

  /* Dedicated Gemini-style Material Design 3 chat for /ai-lab */
  if (isLab) {
    return (
      <div className={cx("m3-chat-shell", className)}>
        <div className="m3-chat-topbar">
          <div className="m3-chat-identity">
            <span className="m3-chat-avatar">
              <Image
                src="/images/esteban-avatar.jpg"
                alt="Esteban Chirinos"
                width={36}
                height={36}
              />
            </span>
            <div>
              <span className="m3-chat-label">Portfolio AI chat</span>
              <span className="m3-chat-sublabel">
                Grounded in Esteban’s real work &amp; projects
              </span>
            </div>
          </div>

          {hasConversation ? (
            <button
              type="button"
              onClick={handleReset}
              disabled={isPending}
              className="m3-chat-reset-btn"
            >
              New chat
            </button>
          ) : null}
        </div>

        <div
          ref={messageListRef}
          data-lenis-prevent=""
          role="log"
          aria-live="polite"
          aria-label="Chat messages"
          className="chat-scroll m3-chat-feed"
        >
          {messages.map((message, index) => {
            const isUser = message.role === "user";

            return (
              <article
                key={`${message.role}-${index}`}
                className={cx(
                  "m3-chat-row",
                  isUser ? "is-user" : "is-assistant",
                )}
              >
                {!isUser ? (
                  <span className="m3-msg-avatar" aria-hidden="true">
                    <Image
                      src="/images/esteban-avatar.jpg"
                      alt=""
                      width={30}
                      height={30}
                    />
                  </span>
                ) : null}

                <div
                  className={cx(
                    "m3-msg-bubble",
                    isUser ? "is-user" : "is-assistant",
                  )}
                >
                  <MessageBody content={message.content} />

                  {!isUser && (message.sources?.length || index > 0) ? (
                    <div className="m3-msg-footer">
                      <div className="m3-msg-sources">
                        {message.sources?.map((source) => (
                          <span key={source} className="m3-source-pill">
                            {source}
                          </span>
                        ))}
                      </div>
                      {index > 0 ? (
                        <button
                          type="button"
                          onClick={() => void handleCopy(message.content, index)}
                          className="m3-copy-btn"
                        >
                          {copiedIndex === index ? "Copied" : "Copy"}
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  {message.setup ? (
                    <p className="m3-msg-setup">{message.setup}</p>
                  ) : null}
                </div>
              </article>
            );
          })}

          {isPending ? (
            <article className="m3-chat-row is-assistant">
              <span className="m3-msg-avatar" aria-hidden="true">
                <Image
                  src="/images/esteban-avatar.jpg"
                  alt=""
                  width={30}
                  height={30}
                />
              </span>
              <div className="m3-msg-bubble is-assistant">
                <PendingStatus />
              </div>
            </article>
          ) : null}
        </div>

        {/* Friendly one-tap suggestions */}
        <div className="m3-suggestions-wrap" aria-label="Suggested questions">
          {askEstebanPrompts.map((prompt) => (
            <button
              key={prompt.label}
              type="button"
              onClick={() => void submitQuestion(prompt.question)}
              disabled={isPending}
              className="m3-suggestion-pill"
              title={prompt.question}
            >
              {prompt.label}
            </button>
          ))}
        </div>

        {/* Gemini-style bottom pill composer */}
        <form onSubmit={handleSubmit} className="m3-composer">
          <label className="sr-only" htmlFor={inputId}>
            Ask Esteban a question
          </label>
          <textarea
            ref={textareaRef}
            id={inputId}
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleTextareaKeyDown}
            placeholder="Ask anything about Stripe, Coinbase, True Rank, or projects..."
            className="m3-composer-input"
            maxLength={500}
            disabled={isPending}
          />
          <button
            type="submit"
            disabled={isPending || input.trim().length === 0}
            className="m3-btn m3-btn-filled m3-composer-send"
          >
            Ask AI
          </button>
        </form>
      </div>
    );
  }

  /* Compact chat used on /goggles desk or home embeds */
  const compactForm = (
    <form
      onSubmit={handleSubmit}
      className={cx("flex gap-2", isClassic ? "flex-col sm:flex-row" : "")}
    >
      <label className="sr-only" htmlFor={inputId}>
        Ask Esteban a question
      </label>
      <input
        id={inputId}
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Ask about Stripe, Coinbase, True Rank, or projects..."
        className={cx(
          "min-h-11 min-w-0 flex-1 rounded-full border px-4 py-2 text-sm outline-none disabled:opacity-50",
          isHome
            ? "hairline bg-base-100 font-medium placeholder:text-base-content/45 focus:border-primary"
            : "border-[#141418]/15 bg-white font-medium text-[#141418] placeholder:text-[#141418]/45 focus:border-[#0b57d0]",
        )}
        maxLength={500}
        disabled={isPending}
      />
      <button
        type="submit"
        disabled={isPending || input.trim().length === 0}
        className="m3-btn m3-btn-filled !min-h-11 !px-5 !text-sm shrink-0 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isHome ? "Ask AI" : "Send"}
      </button>
    </form>
  );

  const compactMessages = (
    <div
      ref={messageListRef}
      data-lenis-prevent=""
      role="log"
      aria-live="polite"
      aria-label="Chat messages"
      className={cx(
        "chat-scroll space-y-2.5 overflow-y-auto rounded-2xl p-3",
        isHome
          ? "min-h-[150px] max-h-[340px] bg-base-200/50"
          : "max-h-[175px] bg-[#f0f4f9] sm:max-h-[225px]",
      )}
    >
      {messages.map((message, index) => (
        <article
          key={`${message.role}-${index}`}
          className={cx(
            "rounded-2xl px-3.5 py-2.5",
            message.role === "user"
              ? "ml-auto max-w-[85%] bg-[#0b57d0] text-white"
              : "mr-auto max-w-[95%] bg-white text-[#1f1f1f]",
          )}
        >
          <MessageBody content={message.content} compact />
          {message.sources?.length ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {message.sources.map((source) => (
                <span
                  key={source}
                  className="rounded-full bg-[#f0f4f9] px-2 py-0.5 text-[10px] font-medium text-[#444746]"
                >
                  {source}
                </span>
              ))}
            </div>
          ) : null}
        </article>
      ))}
      {isPending ? (
        <article className="mr-auto max-w-[90%] rounded-2xl bg-white px-3.5 py-2.5 text-[#1f1f1f]">
          <PendingStatus />
        </article>
      ) : null}
    </div>
  );

  return (
    <div className={cx("space-y-3 text-[#1f1f1f]", className)}>
      <div className="flex flex-wrap gap-1.5">
        {askEstebanPrompts.slice(0, 4).map((prompt) => (
          <button
            key={prompt.label}
            type="button"
            onClick={() => void submitQuestion(prompt.question)}
            className="rounded-full bg-[#e8eef7] px-3 py-1.5 text-xs font-medium text-[#1f1f1f] transition hover:bg-[#d3e3fd] disabled:opacity-50"
            disabled={isPending}
          >
            {prompt.label}
          </button>
        ))}
      </div>
      {compactMessages}
      {compactForm}
    </div>
  );
}
