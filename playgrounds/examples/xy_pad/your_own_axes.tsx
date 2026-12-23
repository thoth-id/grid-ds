import { XYPad } from '@thoth-dev/grid-ds'

export default function YourOwnAxes() {
  return (
    <XYPad
      bigStep={25}
      defaultValue={{ x: 120, y: 40 }}
      formatX={(time) => `${time} ms`}
      label="Delay time and feedback"
      step={5}
      xLabel="Time"
      xMax={200}
      xMin={0}
      yLabel="Feedback"
    />
  )
}
