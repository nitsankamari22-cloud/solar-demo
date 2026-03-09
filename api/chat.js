import { createAnthropic } from '@ai-sdk/anthropic'
import { streamText, tool, convertToModelMessages } from 'ai'
import { z } from 'zod'
import { SYSTEM_PROMPT } from '../src/data/systemPrompt.js'

export const config = { runtime: 'edge' }

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  try {
    const { messages } = await req.json()

    const anthropic = createAnthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    })

    const modelMessages = await convertToModelMessages(messages)

    const result = streamText({
      model: anthropic('claude-sonnet-4-5-20250929'),
      system: SYSTEM_PROMPT,
      messages: modelMessages,
      tools: {
        showContactCTA: tool({
          description: 'Display the contact button for the user to leave their phone number.',
          inputSchema: z.object({
            reason: z.enum([
              'feasibility_positive',
              'feasibility_negative',
              'feasibility_conditional',
              'user_declined',
              'general_inquiry',
            ]),
          }),
          execute: async ({ reason }) => ({ displayed: true, reason }),
        }),
      },
    })

    return result.toUIMessageStreamResponse()

  } catch (err) {
    console.error('[/api/chat]', err)
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
