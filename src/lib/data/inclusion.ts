import {
  AI_INSIGHTS,
  IMPACT_SNAPSHOTS,
  INCLUSION_GAPS,
  LEARNING_MODULES,
  OUTREACH_ACTIVITIES,
  OVERVIEW_AS_OF,
  OVERVIEW_KPIS,
  PROGRAMME_SAVINGS_EFFECT,
  PROGRAMMES,
  SEGMENTS,
} from "@/mock/inclusion"
import type {
  AiInsight,
  ImpactSnapshot,
  InclusionGapRow,
  InsightFeedbackVote,
  LearningModule,
  OutreachActivity,
  OverviewKpi,
  Programme,
  Segment,
} from "@/types/inclusion"

/** Minimum group size a Data Partner is ever shown — individual-level insight never leaves the institution. */
export const PARTNER_MIN_GROUP_SIZE = 10

function storageKey(kind: "programmes" | "learning" | "outreach", orgId: string) {
  return `menya_inclusion_${kind}_${orgId}`
}

function readAll<T>(key: string, seed: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T[]
  } catch {
    // fall through to seed
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(seed))
  } catch {
    // ignore — demo-only state
  }
  return seed
}

function writeAll<T>(key: string, items: T[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // ignore — demo-only state
  }
}

// ─── Segments (read-only — derived from member data, never manually created) ──

export function getSegments(orgId: string): Segment[] {
  return SEGMENTS.filter((s) => s.orgId === orgId)
}

/** Aggregate-only view for a Data Partner: groups under the minimum size are hidden, and no member-level rows. */
export function getSegmentsForPartner(orgId: string): Omit<Segment, "sampleMembers">[] {
  return getSegments(orgId)
    .filter((s) => s.memberCount >= PARTNER_MIN_GROUP_SIZE)
    .map((s) => ({
      id: s.id,
      orgId: s.orgId,
      orgKind: s.orgKind,
      name: s.name,
      description: s.description,
      memberCount: s.memberCount,
      avgInclusionScore: s.avgInclusionScore,
      avgSavingsRwf: s.avgSavingsRwf,
      trend: s.trend,
    }))
}

// ─── Programmes ────────────────────────────────────────────────────────────

export function getProgrammes(orgId: string): Programme[] {
  return readAll(storageKey("programmes", orgId), PROGRAMMES.filter((p) => p.orgId === orgId))
}

export function addProgramme(orgId: string, programme: Omit<Programme, "id" | "orgId">): Programme {
  const key = storageKey("programmes", orgId)
  const all = getProgrammes(orgId)
  const withId: Programme = { ...programme, id: `prog-${Date.now()}`, orgId }
  writeAll(key, [...all, withId])
  return withId
}

// ─── Learning ───────────────────────────────────────────────────────────────

export function getLearningModules(orgId: string): LearningModule[] {
  return readAll(storageKey("learning", orgId), LEARNING_MODULES.filter((m) => m.orgId === orgId))
}

export function addLearningModule(orgId: string, module: Omit<LearningModule, "id" | "orgId">): LearningModule {
  const key = storageKey("learning", orgId)
  const all = getLearningModules(orgId)
  const withId: LearningModule = { ...module, id: `learn-${Date.now()}`, orgId }
  writeAll(key, [...all, withId])
  return withId
}

// ─── Outreach ───────────────────────────────────────────────────────────────

export function getOutreachActivities(orgId: string): OutreachActivity[] {
  return readAll(storageKey("outreach", orgId), OUTREACH_ACTIVITIES.filter((a) => a.orgId === orgId))
}

export function addOutreachActivity(orgId: string, activity: Omit<OutreachActivity, "id" | "orgId">): OutreachActivity {
  const key = storageKey("outreach", orgId)
  const all = getOutreachActivities(orgId)
  const withId: OutreachActivity = { ...activity, id: `out-${Date.now()}`, orgId }
  writeAll(key, [...all, withId])
  return withId
}

// ─── Impact (read-only report) ───────────────────────────────────────────────

export function getImpactSnapshot(orgId: string): ImpactSnapshot | undefined {
  return IMPACT_SNAPSHOTS.find((s) => s.orgId === orgId)
}

// ─── Overview (read-only — derived from member data) ────────────────────────

export function getOverviewKpis(orgId: string): OverviewKpi[] {
  return OVERVIEW_KPIS.filter((k) => k.orgId === orgId)
}

export function getOverviewAsOf(orgId: string): string | undefined {
  return OVERVIEW_AS_OF[orgId]
}

export function getInclusionGaps(orgId: string): InclusionGapRow[] {
  return INCLUSION_GAPS.filter((g) => g.orgId === orgId)
}

export function getProgrammeSavingsEffect(programmeId: string): string | undefined {
  return PROGRAMME_SAVINGS_EFFECT[programmeId]
}

export function getAiInsights(orgId: string): AiInsight[] {
  return AI_INSIGHTS.filter((i) => i.orgId === orgId).slice(0, 3)
}

const INSIGHT_FEEDBACK_KEY = "menya_inclusion_insight_feedback"

function readFeedbackMap(): Record<string, InsightFeedbackVote> {
  try {
    const raw = window.localStorage.getItem(INSIGHT_FEEDBACK_KEY)
    if (raw) return JSON.parse(raw) as Record<string, InsightFeedbackVote>
  } catch {
    // ignore — demo-only state
  }
  return {}
}

export function getInsightFeedback(insightId: string): InsightFeedbackVote | null {
  return readFeedbackMap()[insightId] ?? null
}

export function recordInsightFeedback(insightId: string, vote: InsightFeedbackVote): void {
  const map = readFeedbackMap()
  try {
    window.localStorage.setItem(INSIGHT_FEEDBACK_KEY, JSON.stringify({ ...map, [insightId]: vote }))
  } catch {
    // ignore — demo-only state
  }
}
