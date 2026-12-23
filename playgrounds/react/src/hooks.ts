import { useEffect, useState } from 'react'

export function useMatches(query: string): boolean {
  const [isMatch, setMatch] = useState(() => matchMedia(query).matches)

  useEffect(() => {
    const media = matchMedia(query)

    function onChange(): void {
      setMatch(media.matches)
    }

    media.addEventListener('change', onChange)

    return () => media.removeEventListener('change', onChange)
  }, [query])

  return isMatch
}
