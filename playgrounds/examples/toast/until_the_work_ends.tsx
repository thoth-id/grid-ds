import { Button, Toast } from '@thoth-dev/grid-ds'

export default function UntilTheWorkEnds() {
  function upload() {
    const id = Toast.show({ duration: Infinity, title: 'Uploading report.pdf' })

    setTimeout(() => {
      Toast.close(id)
      Toast.show({ title: 'Upload finished', tone: 'success' })
    }, 2000)
  }

  return <Button onClick={upload}>Upload report</Button>
}
