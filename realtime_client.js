// Cliente de sincronizacion en tiempo real (REST + SSE) hacia api_reportes_sync.py
// El token NUNCA se guarda en codigo publico: se lee de sessionStorage ('reportes_api_token').
window.REALTIME_CLIENT = (function () {
  var state = { connected: false, version: 0, es: null };

  function getBase() {
    return (window.API_BASE_URL || "").replace(/\/+$/, "");
  }

  function getToken() {
    try { return (sessionStorage.getItem("reportes_api_token") || "").trim(); } catch (e) { return ""; }
  }

  function setToken(tok) {
    try { sessionStorage.setItem("reportes_api_token", String(tok || "").trim()); } catch (e) {}
  }

  function fetchRecords(limit) {
    var base = getBase();
    var tok = getToken();
    if (!base || !tok) return Promise.resolve({ ok: false, error: "token_o_url_faltante", records: [] });
    return fetch(base + "/api/records?limit=" + encodeURIComponent(limit || 200), {
      headers: { "X-Reportes-Token": tok }
    }).then(function (r) { return r.json(); });
  }

  function saveRecord(id, data) {
    var base = getBase();
    var tok = getToken();
    if (!base || !tok) return Promise.resolve({ ok: false, error: "token_o_url_faltante" });
    return fetch(base + "/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Reportes-Token": tok },
      body: JSON.stringify({ id: id, data: data })
    }).then(function (r) { return r.json(); });
  }

  function connect(onUpdate) {
    var base = getBase();
    if (!base || typeof EventSource === "undefined") return;
    if (state.es) { try { state.es.close(); } catch (e) {} }
    var es = new EventSource(base + "/api/events");
    es.addEventListener("init", function (ev) {
      state.connected = true;
      try { state.version = (JSON.parse(ev.data) || {}).version || 0; } catch (e) {}
    });
    es.addEventListener("update", function (ev) {
      try {
        var d = JSON.parse(ev.data) || {};
        state.version = d.version || state.version;
        if (typeof onUpdate === "function") onUpdate(d);
      } catch (e) {}
    });
    es.onerror = function () { state.connected = false; };
    state.es = es;
  }

  return { state: state, getBase: getBase, getToken: getToken, setToken: setToken, fetchRecords: fetchRecords, saveRecord: saveRecord, connect: connect };
})();
