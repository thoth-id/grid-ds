import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Live } from './Live'
import type { Density, PageDoc, Theme } from './page'
import type { ReactElement } from 'react'

const READY = 'grid-playground:ready'

interface FrameMessage {
  density: Density
  query: string
  theme: Theme
}

export interface FrameProps {
  density: Density
  name: string
  query: string
  theme: Theme
}

// Overlays cover the window, so on the page itself they would cover the controls: they run in a frame.
export function Frame(props: FrameProps): ReactElement {
  const {
    density,
    name,
    query,
    theme
  } = props
  const ref = useRef<HTMLIFrameElement>(null)
  const latest = useRef<FrameMessage>({ density, query, theme })

  latest.current = { density, query, theme }

  function send(): void {
    ref.current?.contentWindow?.postMessage(latest.current, location.origin)
  }

  useEffect(() => {
    function onMessage(event: MessageEvent): void {
      const isFrame = event.source === ref.current?.contentWindow
      const isSameOrigin = event.origin === location.origin

      if (isFrame && isSameOrigin && event.data === READY) {
        send()
      }
    }

    addEventListener('message', onMessage)

    return () => removeEventListener('message', onMessage)
  }, [])
  useEffect(send, [density, query, theme])

  return (
    <iframe
      ref={ref}
      className={'frame'}
      src={`?embed=${name}`}
      title={`${name} preview`}
    />
  )
}

/** The page inside the frame. */
export function Embed(props: { page: PageDoc }): ReactElement | null {
  const {
    page
  } = props
  const [message, setMessage] = useState<FrameMessage | null>(null)

  useEffect(() => {
    function onMessage(event: MessageEvent<FrameMessage>): void {
      const isParent = event.source === parent
      const isSameOrigin = event.origin === location.origin

      if (isParent && isSameOrigin) {
        setMessage(event.data)
      }
    }

    addEventListener('message', onMessage)
    parent.postMessage(READY, location.origin)

    return () => removeEventListener('message', onMessage)
  }, [])
  useLayoutEffect(() => {
    if (message) {
      document.documentElement.setAttribute('data-gds-theme', message.theme)
    }
  }, [message])

  if (!message || !page.playground) {
    return null
  }

  return (
    <Live
      className={'stage embed'}
      density={message.density}
    >
      <page.playground.Preview query={message.query} />
    </Live>
  )
}

// The preview must not take the focus from the controls, unless someone is using it.
export function holdFocusWhileUnused(): void {
  const focus = HTMLElement.prototype.focus
  let isUsed = false

  function onUse(): void {
    isUsed = true
  }

  function onLeave(): void {
    isUsed = false
  }

  HTMLElement.prototype.focus = function (options) {
    if (isUsed) {
      focus.call(this, options)
    }
  }
  addEventListener('pointerdown', onUse, true)
  addEventListener('keydown', onUse, true)
  addEventListener('blur', onLeave)
}
