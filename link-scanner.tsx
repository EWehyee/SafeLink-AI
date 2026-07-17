'use client'

import { useState } from 'react'
import { Loader2, ScanSearch, CheckCircle2, AlertTriangle, ShieldAlert, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { VerdictHeader } from '@/components/verdict-result'
import { scanLink, type LinkResult } from '@/app/actions/security'
import { cn } from '@/lib/utils'

const SEVERITY = {
  info: { icon: Info, cls: 'text-muted-foreground' },
  warn: { icon: AlertTriangle, cls: 'text-warn' },
  bad: { icon: ShieldAlert, cls: 'text-danger' },
}

export function LinkScanner() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<LinkResult | null>(null)

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await scanLink(url))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5">
        <form onSubmit={handleScan} className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/login"
            className="font-mono text-sm"
            inputMode="url"
            autoComplete="off"
            aria-label="URL to scan"
          />
          <Button type="submit" disabled={loading} className="gap-2 sm:w-40">
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ScanSearch className="size-4" />
            )}
            {loading ? 'Scanning' : 'Scan link'}
          </Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {['https://paypal-secure-login.xyz/verify', 'http://192.168.1.1/account', 'https://github.com'].map(
            (ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setUrl(ex)}
                className="rounded-full border border-border px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              >
                {ex}
              </button>
            ),
          )}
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Host</p>
              <p className="truncate font-mono text-sm">{result.host}</p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Encryption</p>
              <p className={cn('flex items-center gap-1.5 text-sm font-medium', result.https ? 'text-safe' : 'text-danger')}>
                {result.https ? <CheckCircle2 className="size-4" /> : <ShieldAlert className="size-4" />}
                {result.https ? 'HTTPS secured' : 'No HTTPS'}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-1 text-sm font-semibold">What the AI found</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{result.explanation}</p>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Detection signals</h3>
            <ul className="flex flex-col gap-2">
              {result.signals.map((s, i) => {
                const sv = SEVERITY[s.severity]
                const Icon = sv.icon
                return (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <Icon className={cn('mt-0.5 size-4 shrink-0', sv.cls)} />
                    <span>
                      <span className="font-medium">{s.label}.</span>{' '}
                      <span className="text-muted-foreground">{s.detail}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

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
