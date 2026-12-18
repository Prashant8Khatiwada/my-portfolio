import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCheck, Copy, Inbox, Mail, Reply } from "lucide-react";
import { Avatar, Badge, Button, Card, EmptyState, PageHeader, SearchInput, SegmentedControl, Skeleton, useToast } from "./adminUI";
import { cn } from "../../lib/utils";

function relativeTime(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function MessagesTab({ messages, messageLoading, markMessageRead }) {
  const toast = useToast();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const unread = messages.filter((m) => !m.read).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === "unread" && m.read) return false;
      if (!q) return true;
      return `${m.name} ${m.email} ${m.message}`.toLowerCase().includes(q);
    });
  }, [messages, filter, query]);

  // On wide screens, show the first message rather than an empty pane.
  useEffect(() => {
    if (!selectedId && visible.length && window.matchMedia("(min-width: 1024px)").matches) setSelectedId(visible[0].id);
  }, [visible, selectedId]);

  const selected = messages.find((m) => m.id === selectedId);

  const copyEmail = async (email) => {
    await navigator.clipboard.writeText(email);
    toast("Email copied", "success");
  };

  return (
    <div>
      <PageHeader title="Messages" description={unread ? `You have ${unread} unread message${unread > 1 ? "s" : ""}.` : "All caught up."} />

      {messageLoading ? (
        <Skeleton className="h-[560px] w-full rounded-xl" />
      ) : messages.length === 0 ? (
        <EmptyState icon={Inbox} title="No messages yet" description="When someone uses the contact form on your site, it'll show up here." />
      ) : (
        <Card className="grid overflow-hidden lg:grid-cols-[minmax(320px,380px)_1fr] lg:h-[calc(100vh-220px)] lg:min-h-[520px]">
          {/* List */}
          <div className={cn("flex flex-col border-border lg:border-r min-h-0", selected && "hidden lg:flex")}>
            <div className="space-y-3 border-b border-border p-3">
              <SearchInput value={query} onChange={setQuery} placeholder="Search messages…" />
              <SegmentedControl
                size="sm"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "all", label: "All", count: messages.length },
                  { value: "unread", label: "Unread", count: unread },
                ]}
              />
            </div>
            <ul className="flex-1 overflow-y-auto admin-scroll divide-y divide-border">
              {visible.length === 0 && <li className="px-4 py-12 text-center text-sm text-muted-foreground">No messages match.</li>}
              {visible.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(m.id)}
                    className={cn(
                      "relative flex w-full gap-3 px-4 py-3.5 text-left transition-colors",
                      selectedId === m.id ? "bg-accent/70" : "hover:bg-muted/60",
                    )}
                  >
                    {!m.read && <span className="absolute left-1.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-primary" aria-label="Unread" />}
                    <Avatar name={m.name || "?"} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className={cn("truncate text-sm", m.read ? "text-foreground" : "font-semibold text-foreground")}>{m.name || "Unknown sender"}</p>
                        <span className="flex-shrink-0 text-[11px] text-muted-foreground">{relativeTime(m.created_at)}</span>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                      <p className={cn("mt-1 line-clamp-2 text-xs leading-relaxed", m.read ? "text-muted-foreground" : "text-foreground/80")}>{m.message}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Reader */}
          <div className={cn("flex min-h-0 flex-col", !selected && "hidden lg:flex")}>
            {selected ? (
              <>
                <div className="flex items-center gap-2 border-b border-border px-4 py-3 sm:px-6">
                  <Button variant="ghost" size="icon-sm" className="lg:hidden -ml-2" onClick={() => setSelectedId(null)} aria-label="Back to list">
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                  <div className="ml-auto flex items-center gap-2">
                    {!selected.read && (
                      <Button variant="secondary" size="sm" icon={CheckCheck} onClick={() => markMessageRead(selected.id)}>Mark as read</Button>
                    )}
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: Your message")}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
                    >
                      <Reply className="w-3.5 h-3.5" /> Reply
                    </a>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto admin-scroll px-4 py-6 sm:px-8">
                  <div className="flex items-start gap-4">
                    <Avatar name={selected.name || "?"} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-foreground">{selected.name || "Unknown sender"}</h2>
                        {selected.read ? <Badge>Read</Badge> : <Badge tone="primary" dot>New</Badge>}
                      </div>
                      <button type="button" onClick={() => copyEmail(selected.email)} className="group mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground" title="Copy email">
                        <Mail className="w-3.5 h-3.5" /> {selected.email}
                        <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(selected.created_at).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 rounded-xl border border-border bg-background/50 p-5">
                    <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-foreground">{selected.message}</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-8 h-8 opacity-40" />
                Select a message to read it
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
