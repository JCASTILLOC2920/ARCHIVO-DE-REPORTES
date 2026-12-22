// Configuracion de endpoint puente (sin llaves ni credenciales)
window.LOCAL_DB_CONFIG = window.LOCAL_DB_CONFIG || {
  mode: "hybrid_sync",
  apiBase: window.API_BASE_URL || ((location.hostname==="127.0.0.1"||location.hostname==="localhost")?"http://127.0.0.1:8010":"")
};
