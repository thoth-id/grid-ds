import { Input } from '@thoth-dev/grid-ds'

export default function CpfCnpjAndCep() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Mask label="CPF" mask="cpf" defaultValue="52998224725" />
      <Input.Mask label="CNPJ" mask="cnpj" />
      <Input.Mask label="CEP" mask="cep" hint="The digits of the postal code." />
    </div>
  )
}
