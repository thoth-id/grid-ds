window.__tests = window.__tests || {}

window.__tests['inputs'] = async function () {
  const out = {}

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 50)
    })
  }

  const win = frame('DownloadButton')
  const doc = win.document
  const bs = doc.querySelectorAll('.gds-dl-btn')

  out.dl_working = bs[3].textContent + ' busy=' + bs[3].getAttribute('aria-busy')
  out.dl_error = bs[2].textContent + ' | ' + ((doc.querySelector('[role=alert]') || {}).textContent)
  let made = 0
  const orig = win.URL.createObjectURL

  win.URL.createObjectURL = function (b) {
    made++

    return orig.call(win.URL, b)
  }
  bs[1].click()
  await wait(1200)
  out.dl_done = bs[1].textContent +
    ' blobs=' +
    made +
    ' live=' +
    doc.querySelectorAll('[aria-live=polite]')[1].textContent
  await wait(2200)
  out.dl_idle = bs[1].textContent

  return out
}
