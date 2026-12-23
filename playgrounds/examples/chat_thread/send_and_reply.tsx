import { ChatComposer, ChatThread } from '@thoth-dev/grid-ds'
import { useEffect, useRef, useState } from 'react'

const START = [{ author: 'Assistant', id: 1, own: false, text: 'How can I help?', time: '2026-03-12T09:12' }]

export default function SendAndReply() {
  const [messages, setMessages] = useState(START)
  const [isTyping, setTyping] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function add(text: string, own: boolean) {
    setMessages((list) => [
      ...list,
      { author: own ? 'You' : 'Assistant', id: list.length + 1, own, text, time: '2026-03-12T09:13' }
    ])
  }

  function onSend(text: string) {
    add(text, true)
    setTyping(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setTyping(false)
      add('Done. I booked it for you.', false)
    }, 1200)
  }

  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <ChatThread height={240} messages={messages}>
        {isTyping && (
          <ChatThread.Footer>
            <span role="status">Assistant is typing</span>
          </ChatThread.Footer>
        )}
      </ChatThread>
      <ChatComposer onSend={onSend} />
    </div>
  )
}
