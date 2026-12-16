"use client";

import { useEffect, useRef, useState } from "react";
import { sendMessage } from "@/lib/mock/api";
import { fmtDateTime } from "@/lib/trip";
import type { Trip } from "@/lib/types";

export default function MessageThread({ trip, viewer, otherName }: { trip: Trip; viewer: "customer" | "owner"; otherName: string }) {
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [trip.messages.length]);

  const send = () => {
    if (!text.trim()) return;
    sendMessage(trip.id, viewer, text);
    setText("");
  };

  return (
    <div className="flex h-full flex-col">
      <div ref={box} className="max-h-80 min-h-40 flex-1 space-y-3 overflow-y-auto pr-1">
        {trip.messages.length === 0 && <p className="text-sm text-muted">No messages yet. Ask {otherName} anything about this trip.</p>}
        {trip.messages.map((m) => {
          const mine = m.from === viewer;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${mine ? "rounded-br-sm bg-brand-700 text-white" : "rounded-bl-sm bg-brand-50 text-ink"}`}>
                <div>{m.text}</div>
                <div className={`mt-1 text-[10px] ${mine ? "text-brand-200" : "text-muted"}`}>{mine ? "You" : otherName} · {fmtDateTime(m.at)}</div>
              </div>
            </div>
          );
        })}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input className="input" placeholder={`Message ${otherName}…`} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-dark" type="submit" disabled={!text.trim()}>Send</button>
      </form>
    </div>
  );
}
