import { useChat } from '@ai-sdk/react'
import { useEffect, useRef, useState } from 'react'

const PROPERTY_LABELS = {
  private:      'בית פרטי',
  agricultural: 'מבנה חקלאי',
  industrial:   'מבנה תעשייתי',
  nachlah:      'נחלה א׳',
  greenhouse:   'חממות',
  other:        'אחר',
}

function AgentAvatar() {
  return (
    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
      style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#fff' }}>
      ⚖️
    </div>
  )
}

function MessageBubble({ message }) {
  const isUser = message.role === 'user'
  const text = message.parts?.filter(p => p.type === 'text').map(p => p.text).join('') || ''
  if (!text.trim()) return null

  return (
    <div className={`flex items-end gap-2 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && <AgentAvatar />}
      <div
        className="max-w-[80%] px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed"
        style={isUser ? {
          background: 'var(--accent)',
          color: '#080d18',
          borderRadius: '16px 16px 4px 16px',
          fontWeight: 500,
        } : {
          background: 'var(--bg-card-2)',
          color: 'var(--text-primary)',
          borderRadius: '16px 16px 16px 4px',
          border: '1px solid var(--border)',
        }}
      >
        {text}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <AgentAvatar />
      <div className="px-4 py-3 rounded-2xl" style={{ background: 'var(--bg-card-2)', border: '1px solid var(--border)' }}>
        <span className="flex gap-1.5 items-center h-4">
          {[0, 150, 300].map(delay => (
            <span key={delay} className="w-2 h-2 rounded-full animate-bounce"
              style={{ background: 'var(--text-muted)', animationDelay: `${delay}ms` }} />
          ))}
        </span>
      </div>
    </div>
  )
}

export default function RegulatoryChatWindow({ address, propertyType, systemSize, roofArea }) {
  const chatInstance = useChat({
    api: '/api/chat',
    onError: (err) => console.error('[RegChat] error:', err),
  })
  const startedRef = useRef(false)
  const bottomRef  = useRef(null)
  const scrollRef  = useRef(null)
  const [inputText, setInputText] = useState('')

  useEffect(() => {
    if (!startedRef.current && address && systemSize) {
      startedRef.current = true
      const propertyLabel = PROPERTY_LABELS[propertyType] || propertyType
      const contextMsg = [
        `כתובת הפרויקט: ${address}`,
        `סוג נכס: ${propertyLabel}`,
        `גודל מערכת מתוכנן: ${systemSize} kW`,
        roofArea ? `שטח גג: ${roofArea} מ"ר` : null,
        ``,
        `אנא פתח שיחה לבדיקת היתכנות רגולטורית לפרויקט זה.`,
      ].filter(Boolean).join('\n')
      chatInstance.sendMessage({ text: contextMsg })
    }
  }, [address, systemSize])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [chatInstance.messages])

  const isLoading = chatInstance.status === 'submitted' || chatInstance.status === 'streaming'
  const hasError  = !!chatInstance.error
  const visibleMessages = chatInstance.messages.slice(1)

  function handleSend() {
    const text = inputText.trim()
    if (!text || isLoading) return
    chatInstance.sendMessage({ text })
    setInputText('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  return (
    <div className="card space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
            style={{ background: 'var(--accent-dim)', border: '1px solid rgba(245,158,11,0.2)' }}>
            ⚖️
          </div>
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>יועץ רגולטורי - בדיקת היתכנות לפרוייקט</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>מבוסס מסמכי רגולציה רשמיים</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full"
          style={hasError
            ? { background: 'rgba(239,68,68,0.1)', color: '#ef4444' }
            : isLoading
            ? { background: 'rgba(245,158,11,0.1)', color: 'var(--accent)' }
            : { background: 'rgba(16,185,129,0.1)', color: '#10b981' }
          }>
          <span className="w-1.5 h-1.5 rounded-full"
            style={{ background: hasError ? '#ef4444' : isLoading ? 'var(--accent)' : '#10b981',
              animation: isLoading ? 'pulse 1s infinite' : 'none' }} />
          {hasError ? 'שגיאה' : isLoading ? 'מגיב...' : 'מחובר'}
        </div>
      </div>

      {/* Context bar */}
      {(address || systemSize) && (
        <div className="flex flex-wrap gap-3 px-3 py-2 rounded-xl text-xs" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
          {address && <span style={{ color: 'var(--text-secondary)' }}>📍 {address}</span>}
          {propertyType && <><span style={{ color: 'var(--border)' }}>·</span><span style={{ color: 'var(--text-secondary)' }}>🏠 {PROPERTY_LABELS[propertyType] || propertyType}</span></>}
          {systemSize && <><span style={{ color: 'var(--border)' }}>·</span><span style={{ color: 'var(--text-secondary)' }}>⚡ {systemSize} kW</span></>}
        </div>
      )}

      {/* Chat area */}
      <div className="rounded-2xl flex flex-col overflow-hidden" style={{ height: '500px', background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
          {visibleMessages.length === 0 && !isLoading && !hasError && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>⚖️</div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>הסוכן הרגולטורי מתכונן לשיחה</p>
              <p className="text-xs max-w-xs" style={{ color: 'var(--text-muted)' }}>בודק את הנתונים שלך ומכין ניתוח היתכנות...</p>
            </div>
          )}

          {hasError && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                style={{ background: 'rgba(239,68,68,0.1)' }}>⚠️</div>
              <div className="text-center">
                <p className="text-sm font-semibold mb-1" style={{ color: '#ef4444' }}>שגיאת חיבור</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{chatInstance.error?.message || 'לא ניתן להתחבר לסוכן'}</p>
              </div>
              <button onClick={() => chatInstance.reload?.()} className="btn-primary text-sm px-4 py-2">נסה שוב</button>
            </div>
          )}

          {visibleMessages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
          {isLoading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-3 flex gap-2 items-end" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-card)' }}>
          <textarea
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="שאל שאלה על הרגולציה..."
            disabled={isLoading}
            className="flex-1 resize-none text-sm outline-none"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '0.625rem 0.875rem',
              color: 'var(--text-primary)',
              fontFamily: 'Heebo, sans-serif',
              maxHeight: '96px',
              overflowY: 'auto',
              opacity: isLoading ? 0.5 : 1,
            }}
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading}
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
            style={{ background: inputText.trim() && !isLoading ? 'var(--accent)' : 'var(--bg-surface)',
              border: '1px solid var(--border)', cursor: inputText.trim() && !isLoading ? 'pointer' : 'not-allowed' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
              className="w-4 h-4 rotate-180"
              style={{ color: inputText.trim() && !isLoading ? '#080d18' : 'var(--text-muted)' }}>
              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </button>
        </div>
      </div>

      <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
        * הסוכן הרגולטורי מופעל על ידי ClearPermit — מידע לצורכי הכוונה בלבד
      </p>
    </div>
  )
}
