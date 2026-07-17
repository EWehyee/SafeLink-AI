'use client'

import { useState } from 'react'
import { Loader2, MessageSquareWarning, Flag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { VerdictHeader } from '@/components/verdict-result'
import { scanScam, type ScamResult } from '@/app/actions/security'

const EXAMPLE =
  "Congratulations! You've WON $5,000 in the annual promo. To claim your prize, click http://claim-reward-now.xyz and confirm your bank PIN within 2 hours or it expires."

function highlight(text: string, phrases: string[]) {
  if (!phrases.length) return text
  const escaped = phrases
    .filter(Boolean)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!escaped.length) return text
  const re = new RegExp(`(${escaped.join('|')})`, 'gi')
  return text.split(re).map((part, i) =>
    escaped.some((e) => new RegExp(`^${e}$`, 'i').test(part)) ? (
      <mark key={i} className="rounded bg-danger/25 px-0.5 text-danger-foreground">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

export function ScamDetector() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ScamResult | null>(null)

  const handleScan = async () => {
    if (!text.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await scanScam(text))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste a suspicious SMS, WhatsApp message or email here..."
          rows={5}
          className="resize-none"
          aria-label="Message to analyze"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={handleScan} disabled={loading} className="gap-2">
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MessageSquareWarning className="size-4" />
            )}
            {loading ? 'Analyzing' : 'Detect scam'}
          </Button>
          <button
            type="button"
            onClick={() => setText(EXAMPLE)}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Try an example
          </button>
        </div>
        {error && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </Card>

      {result && (
        <Card className="flex flex-col gap-5 p-5">
          <VerdictHeader verdict={result.verdict} riskScore={result.riskScore} />

          <div>
            <h3 className="mb-2 text-sm font-semibold">Message with flagged wording</h3>
            <p className="whitespace-pre-wrap rounded-lg border border-border bg-muted/40 p-3 text-sm leading-relaxed">
              {highlight(text, result.flagged)}
            </p>
          </div>

          <div>
            <h3 className="mb-1 text-sm font-semibold">Why it looks fraudulent</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{result.explanation}</p>
          </div>

          {result.signals.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {result.signals.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 rounded-full border border-warn/40 bg-warn/10 px-2.5 py-1 text-xs font-medium text-warn"
                >
                  <Flag className="size-3" />
                  {s}
                </span>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
            <p className="text-sm">
              <span className="font-semibold text-primary">Recommendation: </span>
              {result.recommendation}
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}
