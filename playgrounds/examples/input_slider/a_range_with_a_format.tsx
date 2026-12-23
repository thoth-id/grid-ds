import { InputSlider } from '@thoth-dev/grid-ds'

export default function ARangeWithAFormat() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <InputSlider
        defaultValue={1800}
        format={(value) => `R$ ${value.toLocaleString('pt-BR')}`}
        label="Budget"
        max={5000}
        step={100}
      />
    </div>
  )
}
