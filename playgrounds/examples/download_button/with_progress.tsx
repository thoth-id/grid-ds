import { DownloadButton } from '@thoth-dev/grid-ds'
import { useEffect, useRef, useState } from 'react'

export default function WithProgress() {
  const [progress, setProgress] = useState(0)
  const timer = useRef(0)

  useEffect(() => () => clearInterval(timer.current), [])

  function backUp() {
    let done = 0

    setProgress(0)

    return new Promise<void>((resolve) => {
      timer.current = window.setInterval(() => {
        done += 10
        setProgress(done)

        if (done === 100) {
          clearInterval(timer.current)
          resolve()
        }
      }, 250)
    })
  }

  return (
    <DownloadButton progress={progress} onDownload={backUp}>
      Back up
    </DownloadButton>
  )
}
