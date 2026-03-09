import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createAnthropic } from '@ai-sdk/anthropic'
import { streamText, tool, convertToModelMessages } from 'ai'
import { z } from 'zod'
import { Readable } from 'node:stream'
import { SYSTEM_PROMPT } from './src/data/systemPrompt.js'
import 'dotenv/config'

const SKILL_ID = 'skill_01C1DrsaBamt2JF7mq4ZnPaX'

function chatApiPlugin() {
  return {
    name: 'chat-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }

        let body = ''
        req.on('data', chunk => { body += chunk })
        req.on('end', async () => {
          try {
            const { messages } = JSON.parse(body)
            console.log('[/api/chat] received', messages?.length, 'messages')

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

            const response = result.toUIMessageStreamResponse()

            res.statusCode = response.status
            response.headers.forEach((value, key) => res.setHeader(key, value))

            Readable.fromWeb(response.body).pipe(res)

          } catch (err) {
            console.error('[/api/chat]', err)
            res.statusCode = 500
            res.end(JSON.stringify({ error: err.message }))
          }
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), chatApiPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    allowedHosts: 'all',
  },
})
