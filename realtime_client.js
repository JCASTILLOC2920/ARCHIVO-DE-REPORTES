// MODO 100% GITHUB VAULT: Cliente de tunel/SSE desactivado.
window.REALTIME_CLIENT = {
  fetchRecords: function () { return Promise.resolve({ ok: false, disabled: true, records: [] }); },
  saveRecord: function () { return Promise.resolve({ ok: false, disabled: true }); },
  connect: function () {},
  disconnect: function () {}
};
