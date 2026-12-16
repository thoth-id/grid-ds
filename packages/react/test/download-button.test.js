window.__tests = window.__tests || {};

window.__tests['inputs'] = async function () {
  var out = {};
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };

  var w = frame('DownloadButton'), d = w.document;
  var bs = d.querySelectorAll('.gds-dl-btn');
  out.dl_working = bs[3].textContent + ' busy=' + bs[3].getAttribute('aria-busy');
  out.dl_error = bs[2].textContent + ' | ' + ((d.querySelector('[role=alert]') || {}).textContent);
  var made = 0, orig = w.URL.createObjectURL;
  w.URL.createObjectURL = function (b) { made++; return orig.call(w.URL, b); };
  bs[1].click(); await wait(1200);
  out.dl_done = bs[1].textContent + ' blobs=' + made + ' live=' + d.querySelectorAll('[aria-live=polite]')[1].textContent;
  await wait(2200);
  out.dl_idle = bs[1].textContent;
  return out;
};
