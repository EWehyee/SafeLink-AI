import { ScanSearch } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { LinkScanner } from '@/components/link-scanner'

export default function ScannerPage() {
  return (
    <div>
      <PageHeader
        icon={ScanSearch}
        title="Link Scanner"
        description="Paste any URL to check HTTPS, domain reputation, phishing keywords, and get an AI risk assessment."
      />
      <LinkScanner />
    </div>
  )
}
