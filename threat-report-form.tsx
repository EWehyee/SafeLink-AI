"use client"

import { useState } from "react"
import { submitThreatReport } from "@/app/actions/security"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Flag, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

const CATEGORIES = ["Phishing link", "Scam SMS", "Fake job", "Money fraud", "Impersonation", "Other"]

export function ThreatReportForm() {
  const router = useRouter()
  const [category, setCategory] = useState(CATEGORIES[0])
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)
    try {
      await submitThreatReport({ category, title, description })
      setTitle("")
      setDescription("")
      setDone(true)
      router.refresh()
      setTimeout(() => setDone(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit report.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="category">Type of threat</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={
                "rounded-full border px-3 py-1 text-xs transition-colors " +
                (category === c
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border text-muted-foreground hover:bg-accent")
              }
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Short title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Fake MTN airtime reward SMS"
          maxLength={160}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">What happened?</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the scam so others can recognize it..."
          rows={3}
          maxLength={2000}
          required
        />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      {done && <p className="text-sm text-safe">Thanks — your report was shared with the community.</p>}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Flag className="size-4" />}
        Report threat
      </Button>
    </form>
  )
}
