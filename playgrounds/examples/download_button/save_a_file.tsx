import { DownloadButton } from '@thoth-dev/grid-ds'

function getInvoices() {
  const rows = 'id,total\n1,"R$ 120,00"\n'

  return Promise.resolve(new Blob([rows], { type: 'text/csv' }))
}

export default function SaveAFile() {
  return (
    <DownloadButton
      filename="invoices.csv"
      sizeLabel="CSV, 1 KB"
      variant="primary"
      onDownload={getInvoices}
    >
      Export invoices
    </DownloadButton>
  )
}
