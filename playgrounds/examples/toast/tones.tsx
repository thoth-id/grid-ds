import { Button, Toast } from '@thoth-dev/grid-ds'

export default function Tones() {
  function sync() {
    Toast.show({ title: 'Sync started', tone: 'info' })
  }

  function save() {
    Toast.show({ title: 'Changes saved', tone: 'success' })
  }

  function add() {
    Toast.show({ description: 'You have 200 MB left.', title: 'Storage almost full', tone: 'warning' })
  }

  function upload() {
    Toast.show({ description: 'report.pdf is larger than 10 MB.', title: 'Upload failed', tone: 'danger' })
  }

  return (
    <>
      <Button onClick={sync}>Sync</Button>
      <Button onClick={save}>Save</Button>
      <Button onClick={add}>Add file</Button>
      <Button onClick={upload}>Upload</Button>
    </>
  )
}
