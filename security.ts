'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { scan, quizResult, threatReport } from '@/lib/db/schema'
import { and, count, desc, eq, gte } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { generateObject } from 'ai'
import { z } from 'zod'
import { MODEL } from '@/lib/ai'
import {
  analyzeLink,
  scamSignals,
  type LinkAnalysis,
  type Verdict,
} from '@/lib/security'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export interface LinkResult extends LinkAnalysis {
  explanation: string
  recommendation: string
}

export async function scanLink(rawUrl: string): Promise<LinkResult> {
  const userId = await getUserId()
  const url = rawUrl.trim().slice(0, 2000)
  if (!url) throw new Error('Please enter a URL.')

  const analysis = analyzeLink(url)

  let explanation =
    analysis.verdict === 'safe'
      ? 'No strong danger signals were found, but always stay cautious with links you did not expect.'
      : 'This link shows warning signs commonly seen in phishing and scam pages.'
  let recommendation =
    analysis.verdict === 'dangerous'
      ? 'Do not click it or enter any information. Delete the message it came from.'
      : 'Verify the sender and open the official site directly instead of using this link.'

  try {
    const { object } = await generateObject({
      model: MODEL,
      schema: z.object({
        explanation: z.string().describe('2-3 sentence plain-language reason for the verdict'),
        recommendation: z.string().describe('one clear action the user should take'),
      }),
      prompt: `You are a phishing analyst. A user submitted this URL: "${url}".
Automated checks produced verdict "${analysis.verdict}" (risk ${analysis.riskScore}/100) with signals: ${analysis.signals.map((s) => s.label).join('; ') || 'none'}.
Explain in simple terms why it is or isn't risky, and give one concrete recommendation. Do not invent facts beyond the signals and URL structure.`,
    })
    explanation = object.explanation
    recommendation = object.recommendation
  } catch {
    // Fall back to heuristic messaging above.
  }

  await db.insert(scan).values({
    userId,
    type: 'link',
    input: url,
    verdict: analysis.verdict,
    riskScore: analysis.riskScore,
    details: { signals: analysis.signals, explanation, recommendation, host: analysis.host },
  })
  revalidatePath('/dashboard')

  return { ...analysis, explanation, recommendation }
}

export interface ScamResult {
  verdict: Verdict
  riskScore: number
  signals: string[]
  explanation: string
  flagged: string[]
  recommendation: string
}

export async function scanScam(text: string): Promise<ScamResult> {
  const userId = await getUserId()
  const message = text.trim().slice(0, 4000)
  if (!message) throw new Error('Please paste a message.')

  const signals = scamSignals(message)
  const heuristicScore = Math.min(100, signals.length * 22)

  let verdict: Verdict =
    heuristicScore >= 60 ? 'dangerous' : heuristicScore >= 25 ? 'suspicious' : 'safe'
  let explanation =
    signals.length > 0
      ? 'This message uses wording patterns frequently seen in scams.'
      : 'No obvious scam wording detected, but stay cautious.'
  let flagged: string[] = signals
  let recommendation = 'Do not reply, click links, or share personal details.'

  try {
    const { object } = await generateObject({
      model: MODEL,
      schema: z.object({
        verdict: z.enum(['safe', 'suspicious', 'dangerous']),
        riskScore: z.number().min(0).max(100),
        explanation: z.string().describe('2-3 sentences, plain language'),
        flagged: z.array(z.string()).describe('exact suspicious phrases quoted from the message'),
        recommendation: z.string().describe('one clear action'),
      }),
      prompt: `Analyze whether this text message is a scam. Message: """${message}"""
Rule-based hints detected: ${signals.join('; ') || 'none'}.
Decide a verdict (safe/suspicious/dangerous), a 0-100 risk score, quote the exact suspicious phrases, explain simply, and give one recommendation.`,
    })
    verdict = object.verdict
    explanation = object.explanation
    flagged = object.flagged.length ? object.flagged : signals
    recommendation = object.recommendation
    await persistScam(userId, message, verdict, object.riskScore, signals, explanation, flagged, recommendation)
    return { verdict, riskScore: object.riskScore, signals, explanation, flagged, recommendation }
  } catch {
    await persistScam(userId, message, verdict, heuristicScore, signals, explanation, flagged, recommendation)
    return { verdict, riskScore: heuristicScore, signals, explanation, flagged, recommendation }
  }
}

async function persistScam(
  userId: string,
  input: string,
  verdict: Verdict,
  riskScore: number,
  signals: string[],
  explanation: string,
  flagged: string[],
  recommendation: string,
) {
  await db.insert(scan).values({
    userId,
    type: 'scam',
    input,
    verdict,
    riskScore,
    details: { signals, explanation, flagged, recommendation },
  })
  revalidatePath('/dashboard')
}

export async function getRecentScans(limit = 8) {
  const userId = await getUserId()
  return db
    .select()
    .from(scan)
    .where(eq(scan.userId, userId))
    .orderBy(desc(scan.createdAt))
    .limit(limit)
}

export async function getDashboardStats() {
  const userId = await getUserId()
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [total] = await db
    .select({ value: count() })
    .from(scan)
    .where(eq(scan.userId, userId))
  const [dangerous] = await db
    .select({ value: count() })
    .from(scan)
    .where(and(eq(scan.userId, userId), eq(scan.verdict, 'dangerous')))
  const [suspicious] = await db
    .select({ value: count() })
    .from(scan)
    .where(and(eq(scan.userId, userId), eq(scan.verdict, 'suspicious')))
  const [thisWeek] = await db
    .select({ value: count() })
    .from(scan)
    .where(and(eq(scan.userId, userId), gte(scan.createdAt, weekAgo)))

  return {
    total: total?.value ?? 0,
    dangerous: dangerous?.value ?? 0,
    suspicious: suspicious?.value ?? 0,
    thisWeek: thisWeek?.value ?? 0,
  }
}

export async function saveQuizResult(score: number, total: number) {
  const userId = await getUserId()
  await db.insert(quizResult).values({ userId, score, total })
  revalidatePath('/dashboard')
}

export async function getBestQuiz() {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(quizResult)
    .where(eq(quizResult.userId, userId))
    .orderBy(desc(quizResult.score), desc(quizResult.createdAt))
    .limit(1)
  return rows[0] ?? null
}

export async function submitThreatReport(input: {
  category: string
  title: string
  description: string
}) {
  const userId = await getUserId()
  const title = input.title.trim().slice(0, 160)
  const description = input.description.trim().slice(0, 2000)
  if (!title || !description) throw new Error('Title and description are required.')
  await db.insert(threatReport).values({
    userId,
    category: input.category,
    title,
    description,
  })
  revalidatePath('/dashboard')
}

export async function getThreatReports(limit = 12) {
  // Community feed: reports from all users (no personal data exposed).
  await getUserId()
  return db
    .select({
      id: threatReport.id,
      category: threatReport.category,
      title: threatReport.title,
      description: threatReport.description,
      createdAt: threatReport.createdAt,
    })
    .from(threatReport)
    .orderBy(desc(threatReport.createdAt))
    .limit(limit)
}
