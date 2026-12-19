export interface FlipPoint {
  x: number
  y: number
}

// Where the element sits in the layout, ignoring a slide that is still running.
export function getFlipPoint(element: HTMLElement, box: DOMRect): FlipPoint {
  const slide = getFlipSlide(element)

  return {
    x: box.left - slide.x,
    y: box.top - slide.y
  }
}

function getFlipSlide(element: HTMLElement): FlipPoint {
  const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform)

  return {
    x: matrix.e,
    y: matrix.f
  }
}

// FLIP: an element that changed slot starts at its old position and slides to the new one.
// Returns false when it did not move, so a running slide is left alone.
export function playFlip(element: HTMLElement, previous: FlipPoint, next: FlipPoint): boolean {
  const slide = getFlipSlide(element)
  const deltaX = previous.x - next.x
  const deltaY = previous.y - next.y

  if (!deltaX && !deltaY) {
    return false
  }

  element.style.transition = 'none'
  element.style.transform = 'translate(' + (deltaX + slide.x) + 'px,' + (deltaY + slide.y) + 'px)'
  element.getBoundingClientRect()
  element.style.transition = 'transform 150ms cubic-bezier(.2,0,0,1)'
  element.style.transform = ''

  return true
}
