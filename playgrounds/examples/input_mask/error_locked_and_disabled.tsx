import { Input } from '@thoth-dev/grid-ds'

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Mask label="CPF" mask="cpf" error="This CPF is already registered." />
      <Input.Mask label="CNPJ" mask="cnpj" defaultValue="11222333000181" locked />
      <Input.Mask label="CEP" mask="cep" defaultValue="01310100" disabled />
    </div>
  )
}
