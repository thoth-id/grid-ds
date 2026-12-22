window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['pwa'] = [
  'install.standaloneFalse',
  'install.canPromptBefore',
  'install.canPromptConsumed',
  'notify.supportedWithout'
]

window.__tests['pwa'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const out = {}

  function mount(win, props, Comp) {
    const box = win.document.createElement('div')

    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(win.React.createElement(win.Grid[Comp], props))

    return box
  }

  function stubMatch(win, standalone) {
    win.matchMedia = function (q) {
      return {
        matches: standalone && q.indexOf('standalone') >= 0,
        media: q,
        addEventListener() { },
        removeEventListener() { }
      }
    }
  }

  function button(box, text) {
    return Array.prototype.filter.call(box.querySelectorAll('button'), (b) => b.textContent === text)[0]
  }

  function txt(el) {
    return el.textContent.replace(/\s+/g, ' ').trim()
  }

  try {
    const win = frame('InstallPrompt')
    const doc = win.document
    const G = win.Grid
    const t = {}

    t.exports = [
      'init',
      'isStandalone',
      'platform',
      'canPromptInstall',
      'promptInstall',
      'notificationsSupported',
      'requestNotifications',
      'registerServiceWorker',
      'subscribePush',
      'unsubscribePush',
      'showNotification'
    ].filter((k) => typeof G.pwa[k] !== 'function')
    t.platform = G.pwa.platform()

    t.previewAndroid = txt(doc.querySelector('#android .gds-pwa')).slice(0, 40)
    t.previewAndroidButton = !!button(doc.querySelector('#android'), 'Install')
    t.previewIosSteps = doc.querySelectorAll('#ios .gds-pwa-steps li').length
    t.previewIosShareIcon = txt(doc.querySelector('#ios .gds-pwa-steps')).indexOf('ios_share') >= 0

    stubMatch(win, false)
    t.standaloneFalse = G.pwa.isStandalone()
    win.localStorage.removeItem('grid-pwa-install-dismissed')

    let calls = 0
    let outcome = null
    const box = mount(
      win,
      {
        platform: 'android',
        onInstall(o) {
          outcome = o
        }
      },
      'InstallPrompt'
    )

    await wait()
    t.hiddenBeforeEvent = box.innerHTML === ''
    t.canPromptBefore = G.pwa.canPromptInstall()
    const ev = new win.Event('beforeinstallprompt', {
      cancelable: true
    })

    ev.prompt = function () {
      calls++

      return Promise.resolve()
    }
    ev.userChoice = Promise.resolve({
      outcome: 'accepted'
    })
    win.dispatchEvent(ev)
    await wait()
    t.defaultPrevented = ev.defaultPrevented
    t.canPromptAfter = G.pwa.canPromptInstall()
    const btn = button(box, 'Install')

    t.installButton = !!btn
    t.promptBeforeClick = calls
    btn.click()
    await wait(100)
    t.promptAfterClick = calls
    t.outcome = outcome
    t.hiddenAfterAccept = box.innerHTML === ''
    t.canPromptConsumed = G.pwa.canPromptInstall()

    const iosBox = mount(
      win,
      {
        platform: 'ios'
      },
      'InstallPrompt'
    )

    await wait()
    t.iosSteps = iosBox.querySelectorAll('.gds-pwa-steps li').length
    t.iosNoInstallButton = !button(iosBox, 'Install')
    const closeBtn = iosBox.querySelector('button[aria-label="Dismiss"]')

    closeBtn.click()
    await wait()
    t.dismissStored = /^\d+$/.test(win.localStorage.getItem('grid-pwa-install-dismissed') || '')
    t.hiddenAfterDismiss = iosBox.innerHTML === ''
    const again = mount(
      win,
      {
        platform: 'ios'
      },
      'InstallPrompt'
    )

    await wait()
    t.hiddenWhileDismissed = again.innerHTML === ''
    win.localStorage.setItem('grid-pwa-install-dismissed', String(Date.now() - 31 * 864e5))
    const expired = mount(
      win,
      {
        platform: 'ios'
      },
      'InstallPrompt'
    )

    await wait()
    t.shownAfterExpiry = !!expired.querySelector('.gds-pwa')

    win.localStorage.removeItem('grid-pwa-install-dismissed')
    stubMatch(win, true)
    t.standaloneTrue = G.pwa.isStandalone()
    const installed = mount(
      win,
      {
        platform: 'ios'
      },
      'InstallPrompt'
    )

    await wait()
    t.hiddenWhenStandalone = installed.innerHTML === ''
    out.install = t
  } catch (error) {
    out.install = {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    }
  }

  try {
    const win = frame('NotificationPrompt')
    const doc = win.document
    const G = win.Grid
    const t = {}

    t.previewTitles = Array.prototype.map.call(doc.querySelectorAll('.gds-pwa-title'), txt)
    t.previewDeniedBody = txt(doc.querySelector('#denied .gds-pwa-body'))
    stubMatch(win, false)
    win.localStorage.removeItem('grid-pwa-notify-dismissed')

    let reqs = 0
    let got = null
    let inClick = false
    let calledInClick = false

    win.Notification = {
      permission: 'default',
      requestPermission(cb) {
        reqs++
        calledInClick = inClick
        win.Notification.permission = 'granted'
        const p = Promise.resolve('granted')

        if (cb) {
          p.then(cb)
        }

        return p
      }
    }
    const box = mount(
      win,
      {
        platform: 'android',
        onPermission(r) {
          got = r
        }
      },
      'NotificationPrompt'
    )

    await wait()
    t.softAsk = txt(box.querySelector('.gds-pwa-title'))
    t.requestsBeforeClick = reqs
    const on = button(box, 'Turn on')

    inClick = true
    on.click()
    inClick = false
    t.requestsSyncInClick = reqs
    t.calledInsideClick = calledInClick
    await wait(100)
    t.permission = got
    t.afterGranted = txt(box.querySelector('.gds-pwa-title'))

    win.Notification.permission = 'denied'
    const denied = mount(
      win,
      {
        platform: 'android'
      },
      'NotificationPrompt'
    )

    await wait()
    t.denied = txt(denied.querySelector('.gds-pwa-title'))
    t.deniedAndroid = /lock icon/.test(txt(denied))
    t.noTurnOn = !button(denied, 'Turn on')
    stubMatch(win, true)
    const deniedIos = mount(
      win,
      {
        platform: 'ios'
      },
      'NotificationPrompt'
    )

    await wait()
    t.deniedIos = /Open Settings/.test(txt(deniedIos))

    stubMatch(win, false)
    const needs = mount(
      win,
      {
        platform: 'ios'
      },
      'NotificationPrompt'
    )

    await wait()
    t.iosNotInstalled = txt(needs.querySelector('.gds-pwa-title'))

    delete win.Notification
    t.supportedWithout = G.pwa.notificationsSupported()
    t.permissionWithout = G.pwa.notificationPermission()
    const unsup = mount(
      win,
      {
        platform: 'android'
      },
      'NotificationPrompt'
    )

    await wait()
    t.unsupported = txt(unsup.querySelector('.gds-pwa-title'))
    t.requestUnsupported = await G.pwa.requestNotifications()
    let rejected = false

    try {
      await G.pwa.subscribePush({})
    } catch (error) {
      rejected = true
    }

    t.subscribeWithoutKeyRejects = rejected
    out.notify = t
  } catch (error) {
    out.notify = {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    }
  }

  return out
}
