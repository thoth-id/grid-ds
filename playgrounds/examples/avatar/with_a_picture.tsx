import { Avatar } from '@thoth-dev/grid-ds'

const PHOTO = `data:image/svg+xml,${encodeURIComponent([
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>",
  "<path fill='#8fa3b8' d='M0 0h40v40H0z'/>",
  "<circle cx='20' cy='16' r='8' fill='#33414f'/>",
  "<path fill='#33414f' d='M6 40a14 14 0 0 1 28 0z'/>",
  "</svg>"
].join(''))}`

export default function WithAPicture() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 12 }}>
      <Avatar name="Ana Souza" size="lg" src={PHOTO} />
      <Avatar name="Bruno Lima" size="lg" src="data:image/png,broken" />
    </div>
  )
}
