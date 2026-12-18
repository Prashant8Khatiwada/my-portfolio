import React, { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  RefreshCw, Eye, Users, Radio, TrendingUp, FolderKanban, Layers, MessageSquareQuote, Inbox,
  ArrowUpRight, AlertCircle, BarChart3,
} from "lucide-react";
import { Button, Card, CardHeader, CardBody, PageHeader, SegmentedControl, Skeleton, EmptyState, Avatar, Badge } from "./adminUI";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/utils";

// Validated against the card surfaces in each theme (see dataviz palette check).
const CHART = {
  light: { line: "#4F63D8", grid: "#e6e9ef", axis: "#6b7280" },
  dark: { line: "#7A8CF0", grid: "#232837", axis: "#8b93a7" },
};

const RANGES = [
  { value: 7, label: "7d" },
  { value: 30, label: "30d" },
  { value: 90, label: "90d" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function StatCard({ icon: Icon, label, value, hint, loading, live }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="w-4 h-4" />
        </div>
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-24" />
      ) : (
        <p className="mt-2 flex items-center gap-2.5 font-display text-[32px] font-semibold leading-none tracking-tight text-foreground tabular-nums">
          {typeof value === "number" ? value.toLocaleString() : value}
          {live && (
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              {value > 0 && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />}
              <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", value > 0 ? "bg-success" : "bg-muted-foreground/40")} />
            </span>
          )}
        </p>
      )}
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-pop">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold text-foreground tabular-nums">
        {payload[0].value.toLocaleString()} <span className="font-normal text-muted-foreground">views</span>
      </p>
    </div>
  );
};

export default function AnalyticsTab({
  rangeDays, setRangeDays, onRefresh, refreshing, error, loading,
  totalViews, uniqueVisitors, liveVisitors, dailyViews, topPages,
  counts, recentMessages, onNavigate,
}) {
  const { theme } = useTheme();
  const c = CHART[theme === "dark" ? "dark" : "light"];
  const rangeViews = useMemo(() => dailyViews.reduce((sum, d) => sum + d.views, 0), [dailyViews]);
  const maxPage = topPages[0]?.views || 1;

  const contentLinks = [
    { key: "projects", label: "Projects", value: counts.projects, icon: FolderKanban },
    { key: "skills", label: "Skills", value: counts.skills, icon: Layers },
    { key: "testimonials", label: "Testimonials", value: counts.testimonials, icon: MessageSquareQuote },
    { key: "messages", label: "Unread messages", value: counts.unread, icon: Inbox, highlight: counts.unread > 0 },
  ];

  return (
    <div>
      <PageHeader
        title={greeting()}
        description="Here's how your portfolio is doing."
        actions={
          <>
            <SegmentedControl options={RANGES} value={rangeDays} onChange={setRangeDays} />
            <Button variant="secondary" onClick={onRefresh} aria-label="Refresh analytics" className="px-3">
              <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </>
        }
      />

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>Couldn't load analytics: {error}</span>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={TrendingUp} label={`Views · last ${rangeDays} days`} value={rangeViews} loading={loading} hint="Page impressions in the selected range" />
        <StatCard icon={Eye} label="All-time page views" value={totalViews} loading={loading} hint="Since tracking started" />
        <StatCard icon={Users} label="Unique visitors" value={uniqueVisitors} loading={loading} hint="Distinct browsers, all time" />
        <StatCard icon={Radio} label="Live now" value={liveVisitors} loading={loading} live hint="Active in the last 5 minutes" />
      </div>

      {/* Charts */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Traffic" description={`Daily page views over the last ${rangeDays} days`} />
          <CardBody className="pt-0">
            <div className="h-[260px]">
              {loading ? (
                <Skeleton className="h-full w-full rounded-lg" />
              ) : dailyViews.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                  <BarChart3 className="w-6 h-6 opacity-50" />
                  No visits recorded in this range yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyViews} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={c.line} stopOpacity={0.22} />
                        <stop offset="100%" stopColor={c.line} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke={c.grid} />
                    <XAxis dataKey="label" stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} minTickGap={24} dy={6} />
                    <YAxis allowDecimals={false} stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} width={44} />
                    <Tooltip content={<ChartTooltip />} cursor={{ stroke: c.axis, strokeWidth: 1, strokeDasharray: "3 3" }} />
                    <Area
                      type="monotone"
                      dataKey="views"
                      stroke={c.line}
                      strokeWidth={2}
                      fill="url(#viewsFill)"
                      dot={false}
                      activeDot={{ r: 5, fill: c.line, stroke: theme === "dark" ? "#141821" : "#ffffff", strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Top pages" description="Most viewed paths in range" />
          <CardBody className="pt-0">
            {loading ? (
              <div className="space-y-3">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
            ) : topPages.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No page visits recorded</p>
            ) : (
              <ul className="space-y-2.5">
                {topPages.map((p) => (
                  <li key={p.path} className="group" title={`${p.path}: ${p.views.toLocaleString()} views`}>
                    <div className="flex items-center justify-between gap-3 text-sm mb-1">
                      <span className="truncate font-mono text-xs text-foreground">{p.path}</span>
                      <span className="tabular-nums text-xs font-medium text-muted-foreground">{p.views.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(p.views / maxPage) * 100}%`, background: c.line }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Content + inbox */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Content" description="What's live on your portfolio" />
          <CardBody className="pt-0">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {contentLinks.map(({ key, label, value, icon: Icon, highlight }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onNavigate(key)}
                  className={cn(
                    "group rounded-xl border p-4 text-left transition-all hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    highlight ? "border-primary/30 bg-accent/60 hover:bg-accent" : "border-border bg-background/50 hover:bg-muted/60",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <Icon className={cn("w-4 h-4", highlight ? "text-primary" : "text-muted-foreground")} />
                    <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <p className="mt-3 font-display text-2xl font-semibold text-foreground tabular-nums">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </button>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Recent messages"
            actions={<Button variant="ghost" size="sm" onClick={() => onNavigate("messages")}>View all</Button>}
          />
          <CardBody className="pt-0">
            {recentMessages.length === 0 ? (
              <EmptyState icon={Inbox} title="Inbox zero" description="New inquiries will show up here." className="py-8 border-0 bg-transparent" />
            ) : (
              <ul className="-mx-2 space-y-0.5">
                {recentMessages.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate("messages")}
                      className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted transition-colors"
                    >
                      <Avatar name={m.name || "?"} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className={cn("text-sm truncate", m.read ? "text-foreground" : "font-semibold text-foreground")}>{m.name || "Unknown"}</p>
                          {!m.read && <Badge tone="primary">New</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{m.message}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
