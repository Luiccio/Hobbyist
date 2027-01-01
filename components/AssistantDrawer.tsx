"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, Paperclip, Phone, Send, ThumbsDown, ThumbsUp, Trash2, X } from "lucide-react";
import { replyTo } from "@/lib/assistant";
import { useAppStore, useDataset } from "@/lib/store";
import type { TextPart } from "@/lib/types";

function MessageBody({
  parts,
  onLink,
}: {
  parts: TextPart[];
  onLink: (href: string) => void;
}) {
  return (
    <p className="whitespace-pre-wrap text-[13px] leading-5 text-[#f4f4f5]">
      {parts.map((part, index) =>
        part.href ? (
          <button
            key={`${part.text}-${index}`}
            type="button"
            onClick={() => onLink(part.href!)}
            className="font-medium text-[#f5d547] underline-offset-2 hover:underline"
          >
            {part.text}
          </button>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )}
    </p>
  );
}

export function AssistantDrawer() {
  const router = useRouter();
  const open = useAppStore((state) => state.assistantOpen);
  const setOpen = useAppStore((state) => state.setAssistantOpen);
  const data = useDataset();
  const today = useAppStore((state) => state.today);
  const sendMessage = useAppStore((state) => state.sendMessage);
  const pushAssistant = useAppStore((state) => state.pushAssistant);

  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<string | undefined>();
  const [listening, setListening] = useState(false);
  const [callMode, setCallMode] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [data.messages.length, open]);

  const lastAssistant = useMemo(
    () => [...data.messages].reverse().find((message) => message.role === "assistant"),
    [data.messages],
  );

  if (!open) return null;

  const submit = (text: string) => {
    const value = text.trim();
    if (!value && !attachment) return;
    const payload = attachment ? `${value}${value ? "\n" : ""}Вложение: ${attachment}` : value;
    sendMessage(payload, attachment);
    pushAssistant(replyTo(payload, useAppStore.getState().data(), today()));
    setDraft("");
    setAttachment(undefined);
    if (callMode && typeof window !== "undefined" && window.speechSynthesis) {
      const spoken = replyTo(payload, useAppStore.getState().data(), today())
        .map((part) => part.text)
        .join("");
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(spoken));
    }
  };

  const startMic = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) {
      setDraft((current) => current || "Распознавание речи в этом браузере недоступно.");
      return;
    }
    const recognition = new Speech();
    recognition.lang = "ru-RU";
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const said = event.results[0]?.[0]?.transcript ?? "";
      setDraft(said);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  };

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[420px] flex-col border-l border-[#2a2a2e] bg-[#141416] shadow-2xl">
      <header className="flex items-center gap-3 border-b border-[#2a2a2e] px-4 py-3">
        <button
          type="button"
          onClick={() => {
            setCallMode((value) => !value);
            if (!callMode && lastAssistant && window.speechSynthesis) {
              const spoken = lastAssistant.parts.map((part) => part.text).join("");
              window.speechSynthesis.speak(new SpeechSynthesisUtterance(spoken));
            }
          }}
          className={`rounded-full p-2 ${callMode ? "bg-[#1f3d2a] text-[#3ddc84]" : "text-[#d6ff4b]"}`}
          title="Голосовой режим"
        >
          <Phone size={16} />
        </button>
        <span className="h-2.5 w-2.5 rounded-full bg-[#3ddc84]" />
        <div className="text-sm font-medium text-white">Ассистент</div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="ml-auto rounded-full p-2 text-[#a1a1aa] hover:bg-[#222226] hover:text-white"
          aria-label="Закрыть"
        >
          <X size={16} />
        </button>
      </header>

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {data.calls.map((call) => (
          <div key={call.id} className="rounded-2xl border border-[#2a2a2e] bg-[#1c1c1e] p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm text-[#f5d547]">{call.title}</div>
                <div className="text-xs text-[#8e8e93]">{call.subtitle}</div>
              </div>
              <div className="text-xs text-[#8e8e93]">{call.time}</div>
            </div>
            <div className="mt-2 flex gap-2 text-[#8e8e93]">
              <ThumbsUp size={14} />
              <ThumbsDown size={14} />
              <Trash2 size={14} />
            </div>
          </div>
        ))}

        {data.messages.length === 0 && (
          <p className="text-sm text-[#8e8e93]">
            Спросите план на день. Я отвечу по привычкам, планеру, дневнику и финансам.
          </p>
        )}

        {data.messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[92%] rounded-2xl px-3 py-2 ${
              message.role === "user"
                ? "ml-auto bg-[#2a2a22] text-[#f5d547]"
                : "bg-[#1c1c1e]"
            }`}
          >
            {message.role === "user" ? (
              <p className="whitespace-pre-wrap text-[13px] leading-5">{message.parts.map((part) => part.text).join("")}</p>
            ) : (
              <MessageBody
                parts={message.parts}
                onLink={(href) => {
                  setOpen(false);
                  router.push(href);
                }}
              />
            )}
          </div>
        ))}
      </div>

      <form
        className="border-t border-[#2a2a2e] p-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
      >
        {attachment && (
          <div className="mb-2 text-xs text-[#a1a1aa]">Вложение: {attachment}</div>
        )}
        <div className="flex items-center gap-2 rounded-full border border-[#2a2a2e] bg-[#1c1c1e] px-3 py-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="text-[#8e8e93] hover:text-white"
            title="Прикрепить"
          >
            <Paperclip size={16} />
          </button>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setAttachment(file.name);
            }}
          />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Сообщение..."
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#71717a]"
          />
          <button
            type="button"
            onClick={startMic}
            className={listening ? "text-[#3ddc84]" : "text-[#3ddc84]/80"}
            title="Микрофон"
          >
            <Mic size={16} />
          </button>
          <button
            type="submit"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3ddc84] text-[#102016]"
            aria-label="Отправить"
          >
            <Send size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
