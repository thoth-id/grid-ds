import { DownloadButton } from '@thoth-dev/grid-ds'
import { useRef } from 'react'

export default function FailedAndRetried() {
  const attempts = useRef(0)

  function getReport() {
    attempts.current += 1

    return attempts.current % 2 === 1
      ? Promise.reject(new Error('offline'))
      : Promise.resolve()
  }

  return (
    <DownloadButton errorText="Could not get the report" onDownload={getReport}>
      Annual report
    </DownloadButton>
  )
}
