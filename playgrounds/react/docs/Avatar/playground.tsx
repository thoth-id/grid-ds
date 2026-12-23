import { Avatar } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { AvatarSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type AvatarValues = {
  name: string
  picture: boolean
  size: AvatarSize
}

const PHOTO = `data:image/svg+xml,${encodeURIComponent([
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>",
  "<path fill='#8fa3b8' d='M0 0h40v40H0z'/>",
  "<circle cx='20' cy='16' r='8' fill='#33414f'/>",
  "<path fill='#33414f' d='M6 40a14 14 0 0 1 28 0z'/>",
  '</svg>'
].join(''))}`

function getCode(values: AvatarValues): string {
  const props = [
    values.name && formatAttribute('name', values.name),
    values.size !== 'md' && `size="${values.size}"`,
    values.picture && 'src="/photos/ana.jpg"'
  ].filter((prop): prop is string => Boolean(prop))

  return `import { Avatar } from '@thoth-dev/grid-ds'

${formatTag('Avatar', props, true)}`
}

function AvatarPreview(props: { values: AvatarValues }): ReactElement {
  const {
    name,
    picture,
    size
  } = props.values

  return (
    <Avatar
      name={name || undefined}
      size={size}
      src={picture ? PHOTO : undefined}
    />
  )
}

export const playground = definePlayground<AvatarValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'picture', type: 'switch' },
    { isContent: true, name: 'name', type: 'text' }
  ],
  initial: {
    name: 'Ana Souza',
    picture: false,
    size: 'md'
  },
  preview: AvatarPreview,
  code: getCode
})
