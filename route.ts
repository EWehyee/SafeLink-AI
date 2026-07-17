import { convertToModelMessages, streamText, type UIMessage } from 'ai'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { ASSISTANT_SYSTEM, MODEL } from '@/lib/ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    model: MODEL,
    system: ASSISTANT_SYSTEM,
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
