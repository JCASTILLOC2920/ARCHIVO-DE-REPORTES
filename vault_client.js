// JC Path Lab - Motor Cifrado 24/7 (AES-256-GCM + PBKDF2-SHA256 + Sesion Ligera <10KB)
(function (global) {
  'use strict';
  const REPO_OWNER = 'jcastilloc2920';
  const REPO_NAME = 'ARCHIVO-DE-REPORTES';
  const SESS_KEY = 'jc_vault_session_v1';
  let _memRecords = null;

  const SLUG_TO_NAME = {
    jc_path_lab: 'JC Path Lab',
    clinica_carrion: 'Clínica Carrión',
    clinica_carrion_ventanilla: 'Clínica Carrión Ventanilla',
    clinica_alfa_prevenir: 'Clínica Alfa Prevenir',
    clinica_la_mujer: 'Clínica La Mujer',
    clinica_la_luz: 'Clínica La Luz',
    clinica_san_clemente: 'Clínica San Clemente',
    uroserv: 'Uroserv',
    essalud: 'EsSalud',
    particular: 'Particular',
    sr_junco: 'Sr. Junco'
  };

  function normSlug(s) {
    const t = String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    if (!t) return '';
    if (t.includes('jc path') || t.includes('jcpath')) return 'jc_path_lab';
    if (t.includes('ventanilla')) return 'clinica_carrion_ventanilla';
    if (t.includes('carrion')) return 'clinica_carrion';
    if (t.includes('alfa') && t.includes('prevenir')) return 'clinica_alfa_prevenir';
    if (t.includes('mujer')) return 'clinica_la_mujer';
    if (t.includes('luz') || t.includes('vilca')) return 'clinica_la_luz';
    if (t.includes('clemente')) return 'clinica_san_clemente';
    if (t.includes('uroserv')) return 'uroserv';
    return t.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60);
  }

  function b64ToBytes(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToB64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }

  async function deriveAesKey(password, saltHex, iterations) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: iterations || 600000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }

  async function importRawAesKey(rawB64) {
    return crypto.subtle.importKey('raw', b64ToBytes(rawB64), { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  }

  async function decryptJson(key, encObj) {
    const iv = b64ToBytes(encObj.iv_b64);
    const ct = b64ToBytes(encObj.ct_b64);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }

  async function encryptJson(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    const ctBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, raw);
    return { iv_b64: bytesToB64(iv), ct_b64: bytesToB64(new Uint8Array(ctBuf)) };
  }

  async function fetchVaultFile(relPath, ghToken) {
    const ts = Date.now();
    // 1. If admin token is available, read via Git Blobs API (supports >1MB with zero CDN cache lag)
    if (ghToken) {
      try {
        const dirUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/vault?ref=main&t=${ts}`;
        const dr = await fetch(dirUrl, { cache: 'no-store', headers: { Authorization: `Bearer ${ghToken}`, Accept: 'application/vnd.github+json' } });
        if (dr.ok) {
          const list = await dr.json();
          const entry = Array.isArray(list) ? list.find(x => x.name === relPath) : null;
          if (entry && entry.sha) {
            const br = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/git/blobs/${entry.sha}`, {
              cache: 'no-store',
              headers: { Authorization: `Bearer ${ghToken}`, Accept: 'application/vnd.github+json' }
            });
            if (br.ok) {
              const bObj = await br.json();
              const bytes = b64ToBytes(bObj.content);
              return JSON.parse(new TextDecoder().decode(bytes));
            }
          }
        }
      } catch (_) {}
    }
    // 2. Commit-SHA immutable URL with 15s sessionStorage cache & 4s AbortController timeout
    try {
      let sha = null;
      try {
        const cached = JSON.parse(sessionStorage.getItem('jc_gh_sha_cache') || 'null');
        if (cached && cached.sha && (ts - cached.ts) < 15000) sha = cached.sha;
      } catch (_) {}
      if (!sha) {
        const hdrs = ghToken ? { Authorization: `Bearer ${ghToken}`, Accept: 'application/vnd.github+json' } : { Accept: 'application/vnd.github+json' };
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const tid = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
        const cr = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/commits/main?t=${ts}`, { cache: 'no-store', headers: hdrs, signal: ctrl ? ctrl.signal : undefined });
        if (tid) clearTimeout(tid);
        if (cr.ok) {
          const cObj = await cr.json();
          if (cObj && cObj.sha) {
            sha = cObj.sha;
            try { sessionStorage.setItem('jc_gh_sha_cache', JSON.stringify({ sha, ts })); } catch (_) {}
          }
        }
      }
      if (sha) {
        const shaUrl = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${sha}/vault/${relPath}`;
        const rSha = await fetch(shaUrl, { cache: 'no-store' });
        if (rSha.ok) return await rSha.json();
      }
    } catch (_) {}
    // 2b. Direct raw.githubusercontent.com fallback
    try {
      const rawUrl = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/vault/${relPath}?t=${ts}`;
      const rRaw = await fetch(rawUrl, { cache: 'no-store' });
      if (rRaw.ok) return await rRaw.json();
    } catch (_) {}
    // 3. Fallback local/GH Pages relative path
    const rLocal = await fetch(`./vault/${relPath}?t=${ts}`, { cache: 'no-store' });
    if (!rLocal.ok) throw new Error('No se pudo cargar bóveda: ' + relPath);
    return await rLocal.json();
  }

  function purgeStaleLocalCaches() {
    try {
      global.REAL_SUPABASE_PATIENTS = [];
      ['patientDatabaseLocal', 'patientDatabase', 'pendingSyncWrites'].forEach(k => localStorage.removeItem(k));
      if (global.indexedDB && indexedDB.deleteDatabase) indexedDB.deleteDatabase('ClinicaReportesDB');
    } catch (_) {}
  }

  function parseCod(cod) {
    const m = String(cod || '').trim().toUpperCase().match(/^(\d{2})([A-Z]+)-(\d+)/);
    return m ? [parseInt(m[1], 10), m[2], parseInt(m[3], 10)] : [0, '', 0];
  }

  function sortRecordsDesc(arr) {
    return (arr || []).slice().sort((a, b) => {
      const ca = String(a.codAtencion || a.cod_atencion || a.id || '');
      const cb = String(b.codAtencion || b.cod_atencion || b.id || '');
      const [ya, , na] = parseCod(ca);
      const [yb, , nb] = parseCod(cb);
      if (yb !== ya) return yb - ya;
      if (nb !== na) return nb - na;
      return cb.localeCompare(ca);
    });
  }

  function computeSemaforo(rec) {
    const diag = String(rec.diagnostico || rec.conclusion || '').trim();
    const firma = Boolean(rec.firmadoPor || rec.firma || String(rec.estado_integridad || '').toUpperCase() === 'FIRMADO' || String(rec.estado || '').toUpperCase() === 'FIRMADO');
    return (diag && firma) ? 'verde' : 'rojo';
  }

  function cleanMed(rec) {
    const raw = String(rec.medSolicitante || rec.med_solicitante || rec.medico_solicitante || '').trim();
    const cleaned = raw.replace(/[-|,/]*\s*\b(CMP|RNE|COP)\s*[:#.-]?\s*\d{0,6}/gi, '').replace(/\(\s*[/\-|,\s]*\)/g, '').trim();
    if (/josehp|castillo\s+cuenca|anatomopat/i.test(cleaned)) return '---';
    return cleaned || '---';
  }

  function cleanClinica(rec) {
    const raw = String(rec.clinica || rec.sede || rec.institucion || '').trim();
    if (raw && !raw.includes('_')) return raw;
    const slug = String(rec.clinica_id || raw || '').trim();
    if (!slug) return '---';
    return SLUG_TO_NAME[slug] || slug.replace(/_/g, ' ');
  }

  async function login(username, password) {
    purgeStaleLocalCaches();
    const uNorm = String(username || '').trim().toLowerCase();
    const manifest = await fetchVaultFile('auth_manifest.json');
    const accKey = Object.keys(manifest.accounts || {}).find(k => k.toLowerCase() === uNorm);
    if (!accKey) throw new Error('Credenciales inválidas.');
    const acc = manifest.accounts[accKey];
    const kek = await deriveAesKey(password, acc.salt_hex, acc.iterations || 600000);
    const vobj = await fetchVaultFile(acc.vault_file);

    let sessionMeta;
    if (acc.rol === 'admin') {
      const plain = await decryptJson(kek, vobj.data);
      const rawKekB64 = bytesToB64(new Uint8Array(await crypto.subtle.exportKey('raw', kek)));
      _memRecords = sortRecordsDesc(plain.records || []);
      sessionMeta = {
        username: accKey,
        rol: 'admin',
        clinica_id: '*',
        clinica_nombre: acc.clinica_nombre || 'JC Path Lab',
        vault_file: acc.vault_file,
        raw_kek_b64: rawKekB64,
        clinic_deks: plain.clinic_deks || {},
        github_token: plain.github_token || ''
      };
    } else {
      const wDek = await decryptJson(kek, vobj.wrapped_deks[accKey]);
      const dekKey = await importRawAesKey(wDek.dek_b64);
      const plain = await decryptJson(dekKey, vobj.data);
      _memRecords = sortRecordsDesc(plain.records || []);
      sessionMeta = {
        username: accKey,
        rol: 'clinica',
        clinica_id: acc.clinica_id,
        clinica_nombre: acc.clinica_nombre || cleanClinica({ clinica_id: acc.clinica_id }),
        vault_file: acc.vault_file,
        dek_b64: wDek.dek_b64
      };
    }

    // Store ONLY lightweight metadata/keys (<10KB) — NEVER the 9MB records array!
    sessionStorage.setItem(SESS_KEY, JSON.stringify(sessionMeta));
    try {
      const cu = { username: accKey, role: sessionMeta.rol, rol: sessionMeta.rol, clinica_id: sessionMeta.clinica_id, name: sessionMeta.clinica_nombre };
      sessionStorage.setItem('currentUser', JSON.stringify(cu));
      localStorage.setItem('currentUser', JSON.stringify(cu));
      localStorage.setItem('reportes_api_user', JSON.stringify(cu));
      sessionStorage.setItem('reportes_api_token', 'vault_session_' + accKey);
    } catch (_) {}
    return sessionMeta;
  }

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESS_KEY) || 'null');
    } catch (_) {
      return null;
    }
  }

  async function ensureRecordsLoaded(forceRefresh) {
    if (_memRecords && !forceRefresh) return _memRecords;
    const sess = getSession();
    if (!sess) return [];
    const vobj = await fetchVaultFile(sess.vault_file, sess.github_token);
    if (sess.rol === 'admin') {
      const kek = await importRawAesKey(sess.raw_kek_b64);
      const plain = await decryptJson(kek, vobj.data);
      _memRecords = sortRecordsDesc(plain.records || []);
    } else {
      const dek = await importRawAesKey(sess.dek_b64);
      const plain = await decryptJson(dek, vobj.data);
      _memRecords = sortRecordsDesc(plain.records || []);
    }
    return _memRecords;
  }

  async function getVaultSha(relPath, token) {
    const dirUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/vault?ref=main&t=${Date.now()}`;
    const dr = await fetch(dirUrl, { cache: 'no-store', headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } });
    if (!dr.ok) return undefined;
    const list = await dr.json();
    const entry = Array.isArray(list) ? list.find(x => x.name === relPath) : null;
    return entry ? entry.sha : undefined;
  }

  async function putGitHubFile(relPath, contentObj, token, message) {
    const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/vault/${relPath}`;
    const sha = await getVaultSha(relPath, token);
    const bodyBytes = new TextEncoder().encode(JSON.stringify(contentObj));
    const putBody = { message, content: bytesToB64(bodyBytes), branch: 'main' };
    if (sha) putBody.sha = sha;
    const p = await fetch(url, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify(putBody)
    });
    if (!p.ok) {
      const errTxt = await p.text();
      throw new Error(`GitHub PUT ${relPath} (${p.status}): ${errTxt.slice(0, 120)}`);
    }
    return await p.json();
  }

  async function syncClinicAndAdminVaults(sess, affectedCid, message) {
    const recs = _memRecords || [];
    const deks = sess.clinic_deks || {};
    const kek = await importRawAesKey(sess.raw_kek_b64);
    const encAdmin = await encryptJson(kek, { records: recs, clinic_deks: deks, github_token: sess.github_token });
    await putGitHubFile(sess.vault_file, { v: 1, data: encAdmin }, sess.github_token, message);
    const cids = Object.keys(deks);
    for (let i = 0; i < cids.length; i++) {
      const cid = cids[i];
      const clinicVaultName = `clinica_${cid}.enc.json`;
      try {
        const curClinicVault = await fetchVaultFile(clinicVaultName, sess.github_token);
        const dekKey = await importRawAesKey(deks[cid]);
        curClinicVault.data = await encryptJson(dekKey, { clinica_id: cid, records: recs });
        await putGitHubFile(clinicVaultName, curClinicVault, sess.github_token, message);
      } catch (_e) {}
    }
  }

  async function saveRecord(incoming) {
    const sess = getSession();
    if (!sess || sess.rol !== 'admin' || !sess.github_token) throw new Error('Solo admin puede guardar');
    await ensureRecordsLoaded(false);
    const cod = String(incoming.codAtencion || incoming.cod_atencion || incoming.id || '').trim().toUpperCase();
    if (!cod) throw new Error('Código de atención requerido');
    const [ca, ct, cn] = parseCod(cod);
    const cliName = cleanClinica(incoming);
    const cid = String(incoming.clinica_id || normSlug(cliName) || '').trim();
    const rec = Object.assign({}, incoming, {
      id: cod, codAtencion: cod, cod_atencion: cod,
      cod_anio: ca, cod_tipo: ct, cod_num: cn,
      clinica: cliName === '---' ? '' : cliName, clinica_id: cid,
      service: ct || incoming.service || (cod.includes('C-') ? 'C' : 'Q'),
      area: ct || incoming.area || (cod.includes('C-') ? 'C' : 'Q'),
      updated_at: new Date().toISOString()
    });
    rec.semaforo = computeSemaforo(rec);

    const idx = _memRecords.findIndex(r => String(r.codAtencion || r.id || '').toUpperCase() === cod);
    if (idx >= 0) _memRecords[idx] = Object.assign({}, _memRecords[idx], rec);
    else _memRecords.unshift(rec);
    _memRecords = sortRecordsDesc(_memRecords);

    await syncClinicAndAdminVaults(sess, cid, `Vault update ${cod}`);
    return rec;
  }

  async function deleteRecord(codAtencion) {
    const sess = getSession();
    if (!sess || sess.rol !== 'admin' || !sess.github_token) throw new Error('Solo admin puede eliminar');
    await ensureRecordsLoaded(false);
    const cod = String(codAtencion || '').trim().toUpperCase();
    const prev = _memRecords.find(r => String(r.codAtencion || r.id || '').toUpperCase() === cod);
    const cid = prev ? prev.clinica_id : '';
    _memRecords = _memRecords.filter(r => String(r.codAtencion || r.id || '').toUpperCase() !== cod);
    await syncClinicAndAdminVaults(sess, cid, `Vault delete ${cod}`);
    return true;
  }

  global.JCVault = {
    login,
    getSession,
    ensureRecordsLoaded,
    getRecords: () => (_memRecords || []),
    getRecord: (cod) => (_memRecords || []).find(r => String(r.codAtencion || r.id || '').toUpperCase() === String(cod || '').trim().toUpperCase()) || null,
    refreshFromGitHub: () => ensureRecordsLoaded(true),
    saveRecord,
    deleteRecord,
    computeSemaforo,
    cleanMed,
    cleanClinica,
    purgeStaleLocalCaches
  };
})(window);
