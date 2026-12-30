/* JC_SW_DISABLED + AUTO_VERSION_RELOAD */
(function () {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (r) { r.unregister(); });
    });
  }
  if ('caches' in window) {
    caches.keys().then(function (keys) {
      keys.forEach(function (k) { caches.delete(k); });
    });
  }
  var base = (location.pathname.indexOf('/REGISTRO') !== -1 || location.pathname.indexOf('/LISTADEUSUARIOS') !== -1) ? '../version.json' : './version.json';
  function checkLiveVersion() {
    fetch(base + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (d) {
      if (!d || !d.v) return;
      var cur = sessionStorage.getItem('jc_live_version');
      if (!cur) {
        sessionStorage.setItem('jc_live_version', d.v);
        return;
      }
      if (cur !== d.v) {
        sessionStorage.setItem('jc_live_version', d.v);
        var u = new URL(location.href);
        u.searchParams.set('_v', d.v);
        location.replace(u.toString());
      }
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkLiveVersion);
  else checkLiveVersion();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkLiveVersion(); });
  setInterval(checkLiveVersion, 60000);
})();
