import { GridProvider, Input, defineMasks } from '@thoth-dev/grid-ds'

const masks = defineMasks({
  plate: {
    mask: 'AAA-0A00',
    placeholder: 'ABC-1D23',
    uppercase: true,
    validate: (raw) => raw.length === 7 || 'Enter all 7 characters of the plate.'
  }
})

export default function AMaskOfTheApp() {
  return (
    <GridProvider masks={masks}>
      <div style={{ width: 280 }}>
        <Input.Mask label="Vehicle plate" mask="plate" defaultValue="BRA2E19" />
      </div>
    </GridProvider>
  )
}
