function copyLegacy(text: string): boolean {
  const textarea = document.createElement('textarea')
  let isCopied = false

  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.cssText = 'position:fixed;top:0;opacity:0'
  document.body.appendChild(textarea)
  textarea.select()

  try {
    isCopied = document.execCommand('copy')
  } catch {
    isCopied = false
  }

  document.body.removeChild(textarea)

  return isCopied
}

export function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => copyLegacy(text))
  }

  return Promise.resolve(copyLegacy(text))
}
