// /bench data: the model-canary summary shaped for the page. Older summaries without
// labels, vendors or lifecycle fields still render: labels come from ai.ts and the
// vendor is guessed from the model id. Used by the page and its chart script.
import { modelColor, modelLabel, median } from './ai';

export type Limits = { five_hour?: number | null; seven_day?: number | null; monthly?: number | null } | null;
export type Review = { cause: string; checked?: string; note: string };
/**
 * What a run means for its model: clean (every hidden test passed), a known miss (it failed
 * only tests this model has failed on an earlier day, so nothing changed) or a new miss (at
 * least one test it never failed before, or a summary too old to say which tests failed).
 */
export type Kind = 'clean' | 'known' | 'new';
export type Run = {
  date: string; passed: boolean; score: number; wall_seconds: number; over_limit?: boolean;
  limits?: { before: Limits; after: Limits }; api_cost_usd?: number | null; tokens?: number; output?: number;
  review?: Review; harness_version?: string; plan?: string; failed?: string[]; kind: Kind;
  /** The failed tests this model hadn't failed before (all of them when that's unknown). */
  fresh?: string[];
};
type Latest = Omit<Run, 'tokens'> & { hidden_passed: number; hidden_total: number; tokens: Record<string, number> };
type RawModel = {
  model: string; plan: string; effort?: string; runs: number; latest: Latest; history: Omit<Run, 'kind' | 'fresh'>[];
  label?: string; vendor?: string; family?: string; base?: string | null; successor?: string | null;
  retired?: string | null; until?: string | null; first?: string; last?: string;
};
export type Variant = { tie?: string; rounding?: string; sep?: string; quote?: string; units?: string; split?: string; schedule?: { rule?: string; wrap?: boolean; years?: number } };
export type RawBench = {
  schema?: number; updated?: string; date?: string; hidden_total?: number; task_version?: number;
  variant?: Variant; events?: { date: string; vendor: string; kind?: string; text: string }[];
  /** The input of each hidden test that's the same every day, by test name. */
  tests?: Record<string, string>;
  models: Record<string, RawModel>;
};

export type Group = 'Anthropic' | 'OpenAI' | 'Google' | 'Other';
export const GROUPS: Group[] = ['Anthropic', 'OpenAI', 'Google', 'Other'];
export type Line = 'solid' | 'dashed' | 'dotted';
export type Model = {
  key: string; model: string; label: string; name: string; vendor: string; group: Group; family: string;
  base: string | null; successor: string | null; predecessor: string | null; retired: string | null; until: string | null;
  first: string; last: string; plan: string; effort: string; latest: Latest; history: Run[]; color: string; line: Line;
};
export type BenchEvent = { date: string; group: Group; text: string };
export type Bench = {
  date: string; hidden_total: number; variant: Variant; tests: Record<string, string>;
  models: Model[]; active: Model[]; retired: Model[]; axis: string[]; events: BenchEvent[];
};

const plainEffort = (e?: string) => !e || e === 'medium' || e === 'default';
/** A model run at a second effort level is its own entry, named for it: "Haiku 5.5 high". */
export const displayName = (label: string, effort?: string) => label + (plainEffort(effort) ? '' : ` ${effort}`);

export function guessVendor(id: string) {
  if (/^claude|anthropic/i.test(id)) return 'Anthropic';
  if (/^(gpt|o\d|codex)|openai/i.test(id)) return 'OpenAI';
  if (/^gemini|google/i.test(id)) return 'Google';
  if (/deepseek/i.test(id)) return 'DeepSeek';
  return 'Other';
}
export const groupOf = (vendor: string): Group =>
  (vendor === 'Anthropic' || vendor === 'OpenAI' || vendor === 'Google' ? vendor : 'Other');

const DAY = 864e5;
const toDay = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
const fromDay = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
/** Whole days from a to b. */
export const daysBetween = (a: string, b: string) => toDay(b) - toDay(a);
/** Every date from first to last, so a day without runs is a gap rather than missing. */
export function dayRange(first: string, last: string) {
  const out: string[] = [];
  for (let d = toDay(first); d <= toDay(last); d++) out.push(fromDay(d));
  return out;
}

/** Hidden tests that get a new input every day, so failing one again isn't the same mistake. */
export const isRandomTest = (t: string) => /_random_|_run_time_/.test(t);

/** Each run's kind, from the tests the same model failed on earlier days. */
export function classify(history: Omit<Run, 'kind' | 'fresh'>[]): Run[] {
  const before = new Set<string>();
  return history.map((r) => {
    if (r.passed) return { ...r, kind: 'clean' };
    const failed = r.failed ?? [];
    const fresh = failed.filter((t) => !before.has(t) || isRandomTest(t));
    const kind: Kind = failed.length && !fresh.length ? 'known' : 'new';
    failed.forEach((t) => before.add(t));
    return { ...r, kind, fresh };
  });
}

export function normalize(raw: RawBench): Bench {
  const entries = Object.entries(raw.models ?? {}).filter(([, m]) => m.history?.length);
  const keys = new Set(entries.map(([k]) => k));
  const models = entries.map(([key, m]): Model => {
    const history = classify([...m.history].sort((a, b) => a.date.localeCompare(b.date)));
    const label = m.label ?? modelLabel(m.model);
    const effort = m.effort ?? 'medium';
    const vendor = m.vendor ?? guessVendor(m.model);
    // Older summaries don't say which entry is an effort variant: it's the one sharing a
    // model id with a medium entry.
    let base = m.base ?? null;
    if (m.base === undefined && !plainEffort(effort)) base = entries.find(([k, o]) => k !== key && o.model === m.model && plainEffort(o.effort))?.[0] ?? null;
    if (base && !keys.has(base)) base = null;
    const successor = m.successor && keys.has(m.successor) ? m.successor : null;
    const name = displayName(label, effort);
    return {
      key, model: m.model, label, name, vendor, group: groupOf(vendor), family: m.family ?? label.split(' ')[0].toLowerCase(),
      base, successor, predecessor: null, retired: m.retired ?? null, until: m.until ?? null,
      first: m.first ?? history[0].date, last: m.last ?? history.at(-1)!.date, plan: m.plan, effort, latest: m.latest, history,
      color: modelColor(name), line: base ? 'dotted' : m.successor ? 'dashed' : 'solid',
    };
  });
  const byKey = new Map(models.map((m) => [m.key, m]));
  for (const m of models) if (m.successor) byKey.get(m.successor)!.predecessor ??= m.key;

  // Vendor by vendor, each model followed by its effort variants and then its predecessor.
  const ordered: Model[] = [];
  const seen = new Set<string>();
  const place = (m: Model) => {
    if (seen.has(m.key)) return;
    seen.add(m.key);
    ordered.push(m);
    models.filter((o) => o.base === m.key).forEach(place);
    models.filter((o) => o.successor === m.key).forEach(place);
  };
  for (const g of GROUPS) {
    const mine = models.filter((m) => m.group === g);
    mine.filter((m) => !m.base && !m.successor).forEach(place);
    mine.forEach(place);
  }

  const lastRun = models.map((m) => m.last).sort().at(-1);
  const date = raw.date ?? lastRun ?? '';
  const first = models.map((m) => m.first).sort()[0];
  const axis = first ? dayRange(first, date > lastRun! ? date : lastRun!) : [];
  return {
    date, hidden_total: raw.hidden_total ?? 157, variant: raw.variant ?? {}, tests: raw.tests ?? {},
    models: ordered, active: ordered.filter((m) => !m.retired), retired: ordered.filter((m) => m.retired), axis,
    events: (raw.events ?? []).map((e) => ({ date: e.date, group: groupOf(e.vendor), text: e.text })),
  };
}

/** Review notes are plain text with `code` in backticks. */
export const noteHtml = (note: string) => note
  .replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!)
  .replace(/`([^`]+)`/g, '<code>$1</code>');

const nums = (xs: (number | null | undefined)[]) => xs.filter((x): x is number => x != null && Number.isFinite(x));
const med = (xs: (number | null | undefined)[]) => { const v = nums(xs); return v.length ? median(v) : null; };

/**
 * Average share of hidden tests passed, to one decimal, never rounded up to 100% while a
 * test was missed: 99.96% shows as 99.9%.
 */
export function scorePct(runs: Run[]) {
  if (!runs.length) return null;
  const mean = (runs.reduce((n, r) => n + r.score, 0) / runs.length) * 100;
  return runs.every((r) => r.passed) ? '100%' : `${Math.min(99.9, Math.round(mean * 10) / 10).toFixed(1)}%`;
}

/** Lifetime numbers for one model: run counts by kind, the average score and medians. */
export function lifetime(m: Model) {
  const h = m.history;
  const count = (k: Kind) => h.filter((r) => r.kind === k).length;
  return {
    runs: h.length, clean: count('clean'), known: count('known'), fresh: count('new'), score: scorePct(h),
    time: med(h.map((r) => r.wall_seconds)), tokens: med(h.map((r) => r.tokens)), price: med(h.map((r) => r.api_cost_usd)),
  };
}

/** Hidden tests failed by a run: the listed names, or a count worked out from the score. */
export const missedCount = (r: Run, total: number) => r.failed?.length || Math.max(1, Math.round((1 - r.score) * total));

export const PAIRED_MIN = 5;
/**
 * A model against its predecessor on the days both ran the same task: the ratio of the
 * two medians over those days, minus one. n is the number of shared days; with fewer
 * than PAIRED_MIN there's no comparison.
 */
export function paired(m: Model, prev: Model) {
  const theirs = new Map(prev.history.map((r) => [r.date, r]));
  const pairs = m.history.filter((r) => theirs.has(r.date)).map((r) => [r, theirs.get(r.date)!] as const);
  const change = (pick: (r: Run) => number | null | undefined) => {
    const both = pairs.filter(([a, b]) => pick(a) != null && pick(b) != null);
    if (both.length < PAIRED_MIN) return null;
    const a = median(both.map(([r]) => pick(r)!));
    const b = median(both.map(([, r]) => pick(r)!));
    return b ? a / b - 1 : null;
  };
  const n = pairs.length;
  if (n < PAIRED_MIN) return { n };
  return {
    n, time: change((r) => r.wall_seconds), tokens: change((r) => r.tokens), price: change((r) => r.api_cost_usd),
  };
}

/**
 * Weekly medians of daily points, in 7-day buckets that end on the last day of the axis,
 * each placed on its bucket's last day. Weeks without a run are left out (a gap).
 */
export function weekly(pts: { i: number; v: number }[], end: number) {
  const buckets = new Map<number, number[]>();
  for (const p of pts) {
    const b = Math.floor((end - p.i) / 7);
    buckets.set(b, [...(buckets.get(b) ?? []), p.v]);
  }
  return [...buckets].map(([b, vs]) => ({ i: end - b * 7, v: median(vs) })).sort((a, b) => a.i - b.i);
}

/** "+12%" / "−8%", with a real minus sign. */
export const pctChange = (x: number) => {
  const n = Math.round(x * 100);
  return `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)}%`;
};
