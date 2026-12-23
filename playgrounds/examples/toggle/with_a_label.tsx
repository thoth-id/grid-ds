import { Toggle } from '@thoth-dev/grid-ds'

export default function WithALabel() {
  return (
    <>
      <Toggle defaultPressed icon="videocam">Camera</Toggle>
      <Toggle icon="mic">Microphone</Toggle>
      <Toggle disabled icon="headphones">Monitor</Toggle>
    </>
  )
}
