import { Input, formatCpf } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function TheRawValue() {
  const [cpf, setCpf] = useState('52998224725')

  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Mask label="CPF" mask="cpf" value={cpf} onValueChange={setCpf} />
      <span>Raw value: {cpf || 'empty'}</span>
      <span>Formatted: {cpf ? formatCpf(cpf) : 'empty'}</span>
    </div>
  )
}
