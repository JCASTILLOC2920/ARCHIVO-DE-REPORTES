// [ORQUESTADOR COLMENA - AGENTE 1]: Guard centralizado anti-doble DOMContentLoaded

if (typeof window !== 'undefined' && !window._colmenaListenersInitialized) {

    window._colmenaListenersInitialized = true;

    console.log('[Colmena Agent 1] Listeners centralizados correctamente.');

}



// main.js

// PROTOCOLO ACTOR-CRITICO: Orquestador Principal (Punto de Entrada Modular)



import { initLocalDatabases, patientDatabase, loadDoctorsData, doctorsDatabase, categoriesDatabase, templatesDatabase, sortPatientArray, triggerAutomaticBackup, syncPatientsFromSupabase, syncTemplatesFromSupabase, syncCategoriesFromSupabase, subscribePatientsRealtime, savePatient, deletePatient, updateSyncStatusUI, fetchFullPatientDetails, fetchDeltaUpdates, processSyncQueue, uploadAllLocalReportsToSupabase, normalizeSexo, saveSurgicalCaseToLRU, getSurgicalCaseFromLRU, getRecentSurgicalCasesLRU, syncEngine } from './db_service.js?v=20261230_0418';

import { initTableUI, renderTable, applyFilters, setCurrentService } from './ui_tables.js?v=20261230_0418';

import { initModalListeners, openModal, closeModal } from './ui_editor.js?v=20261230_0418';

import { openPrintWindow } from './pdf_engine.js?v=20261230_0418';

import { initDictaphone, startDictation } from './dictaphone_core.js?v=20261230_0418';

import { initReportEditorLogic, populateEditorModal, openReportEditor } from './ui_report_editor.js?v=20261230_0418';

import { initAdminUI, populateModalDoctorsSelect } from './ui_admin.js?v=20261230_0418';

import { initBoletasModule, getStoredEmpresas, getStoredBoletas, generateNextBoletaCode, generateBoletaPDF, renderEmpresasSelect, renderEmpresasTable, renderBoletasTable } from './boletas_manager.js?v=20261230_0418';

import { openMobileReportReader, closeMobileReportReader } from './mobile_report_reader.js?v=20261230_0418';

import { initClientSimulator, openClientSimulatorModal, switchToClient, exitClientSimulation } from './client_simulator.js?v=20261230_0418';

import { initGroqCopilot, openGroqCopilotModal } from './groq_copilot.js?v=20261230_0418';



// ============================================================================

// CONTROLADOR DEL SIDEBAR LATERAL ULTRA-DELGADO, RETRÁCTIL Y RESPONSIVE

// ============================================================================

function initSidebarNavigation() {

    const appContainer = document.getElementById('appContainer');

    const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');

    const sidebarBackdrop = document.getElementById('sidebarBackdrop');

    if (!appContainer) return;



    const isDesktop = window.innerWidth > 768;

    const savedState = localStorage.getItem('sidebarCollapsed');

    appContainer.classList.add('hover-expand');



    if (isDesktop && (savedState === 'true' || savedState === null)) {

        appContainer.classList.add('collapsed');

    }



    if (sidebarToggleBtn && !window._sidebarToggleInitialized) {

        window._sidebarToggleInitialized = true;

        sidebarToggleBtn.addEventListener('click', (e) => {

            e.preventDefault();

            if (window.innerWidth <= 768) {

                const isOpen = appContainer.classList.toggle('sidebar-active');

                appContainer.classList.toggle('mobile-sidebar-open', isOpen);

            } else {

                const isCollapsed = appContainer.classList.toggle('collapsed');

                localStorage.setItem('sidebarCollapsed', isCollapsed ? 'true' : 'false');

                setTimeout(() => {

                    if (typeof window.applyFilters === 'function') window.applyFilters(false);

                }, 260);

            }

        });

    }



    if (sidebarBackdrop) {

        sidebarBackdrop.addEventListener('click', () => {

            appContainer.classList.remove('sidebar-active', 'mobile-sidebar-open');

        });

    }



    document.querySelectorAll('.sidebar-nav .nav-item-btn').forEach(btn => {

        btn.addEventListener('click', () => {

            if (window.innerWidth <= 768) {

                appContainer.classList.remove('sidebar-active', 'mobile-sidebar-open');

            }

        });

    });



    document.querySelectorAll('.nav-item-btn').forEach(btn => {

        const textSpan = btn.querySelector('.nav-item-text');

        if (textSpan && !btn.getAttribute('title')) {

            btn.setAttribute('title', textSpan.textContent.trim());

        }

    });



    document.addEventListener('keydown', (e) => {

        if ((e.altKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {

            const tag = (document.activeElement?.tagName || '').toLowerCase();

            const isEditable = document.activeElement?.isContentEditable || tag === 'input' || tag === 'textarea';

            if (!isEditable) {

                e.preventDefault();

                sidebarToggleBtn?.click();

            }

        }

    });

}



function initMainApp() {
    const isVaultMode = typeof window !== 'undefined' && Boolean(
        window.JCVault || sessionStorage.getItem('jc_vault_session_v1') || localStorage.getItem('jc_vault_session_v1')
    );

    initSidebarNavigation();



    // Aplicar tema guardado al cargar

    const savedTheme = localStorage.getItem('appTheme') || 'dark';

    document.body.classList.remove('light-theme', 'theme-glass', 'dark-mode', 'light-mode');

    if (savedTheme === 'light') {

        document.body.classList.add('light-theme');

    } else if (savedTheme === 'glass') {

        document.body.classList.add('theme-glass');

    }



    // 0. Control de Acceso (RBAC) y Redirección

    let currentUser = null;

    try {

        currentUser = JSON.parse(localStorage.getItem('currentUser'));

    } catch (eUser) {

        currentUser = null;

    }



    if (!currentUser) {
        let vaultSess = null;
        try {
            vaultSess = (window.JCVault && typeof window.JCVault.getSession === 'function')
                ? window.JCVault.getSession()
                : JSON.parse(sessionStorage.getItem('jc_vault_session_v1') || localStorage.getItem('jc_vault_session_v1') || 'null');
        } catch (_e) {}
        if (isVaultMode && vaultSess && vaultSess.rol && vaultSess.rol !== 'admin') {
            currentUser = {
                usuario: vaultSess.username || 'clinica',
                nombres: vaultSess.display_name || vaultSess.clinica || vaultSess.username || 'Clínica',
                apellidos: '',
                perfil: 'Clínica'
            };
        } else {
            currentUser = {
                usuario: 'admin',
                nombres: 'DR. JOSEHP CHRISTOPHER CASTILLO CUENCA',
                apellidos: '',
                perfil: 'Administrador'
            };
            if (!isVaultMode) {
                try { localStorage.setItem('currentUser', JSON.stringify(currentUser)); } catch(e){}
            }
        }
    }



    // Configurar clase en body para ocultar elementos marcados con .admin-only por CSS

    if (currentUser && currentUser.perfil && currentUser.perfil !== 'Administrador' && currentUser.usuario !== 'admin') {

        document.body.classList.add('role-clinic');

    } else {

        document.body.classList.remove('role-clinic');

    }



    // Clase especial para Dr. Castañeda (perfil Usuario, Urología) → tema azul urológico

    const isVictorCastaneda = currentUser && (

        currentUser.usuario === 'drvictorcastaneda' ||

        (currentUser.nombres && currentUser.nombres.toUpperCase().includes('CASTAÑEDA'))

    );

    if (isVictorCastaneda) {

        document.body.classList.add('role-urology');

    } else {

        document.body.classList.remove('role-urology');

    }



    // Encabezado institucional oficial: Si existe #headerLabTitle, se preserva intacto

    const headerLabTitle = document.getElementById('headerLabTitle');

    if (!headerLabTitle) {

        // Personalizar cabecera con el nombre de usuario solo si existe el contenedor legacy

        const welcomeText = document.querySelector('.welcome-text strong');

        if (welcomeText && currentUser) {

            let name = currentUser.nombres || '';

            name = name.replace('JOSEPH', 'JOSEHP').replace('CRISTOPHER', 'CHRISTOPHER');

            welcomeText.textContent = name;

        }



        // Inyectar badge de especialidad para perfil 'Usuario' (Médicos especialistas)

        const welcomeSpan = document.querySelector('.welcome-text');

        if (welcomeSpan && currentUser && currentUser.perfil === 'Usuario' && !document.getElementById('specialtyBadge')) {

            const specialtyRaw = (currentUser.especializacion || currentUser.especialidad || '').trim().toUpperCase();

            const specialty = specialtyRaw || (isVictorCastaneda ? 'UROLOGÍA' : '');

            if (specialty) {

                const badge = document.createElement('span');

                badge.id = 'specialtyBadge';

                badge.className = 'specialty-badge';

                badge.setAttribute('title', `Especialidad: ${specialty}`);

                badge.innerHTML = `<i class="fa-solid fa-user-doctor" style="font-size:0.8em; margin-right:4px;"></i>${specialty}`;

                welcomeSpan.appendChild(badge);

            }

        }

    }



    // Añadir botón de Cerrar Sesión y Cambiar Tema en la cabecera

    const headerRight = document.querySelector('.header-right');

    if (headerRight) {

        if (!document.getElementById('btnThemeToggle')) {

            const themeBtn = document.createElement('button');

            themeBtn.id = 'btnThemeToggle';

            themeBtn.className = 'header-utility-btn';

            themeBtn.style.marginLeft = '10px';



            const updateThemeButtonState = (theme) => {

                document.body.classList.remove('light-theme', 'theme-glass', 'dark-mode', 'light-mode');

                if (theme === 'glass') {

                    document.body.classList.add('theme-glass');

                    themeBtn.innerHTML = '<i class="fa-solid fa-gem"></i>';

                    themeBtn.title = 'Tema actual: Cristal (Glass). Clic para cambiar a Claro';

                } else if (theme === 'light') {

                    document.body.classList.add('light-theme');

                    themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';

                    themeBtn.title = 'Tema actual: Claro. Clic para cambiar a Oscuro';

                } else {

                    themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';

                    themeBtn.title = 'Tema actual: Oscuro. Clic para cambiar a Cristal (Glass)';

                }

            };



            const initialTheme = localStorage.getItem('appTheme') || 'dark';

            updateThemeButtonState(initialTheme);



            themeBtn.addEventListener('click', () => {

                const currentTheme = localStorage.getItem('appTheme') || 'dark';

                let nextTheme = 'dark';

                let toastMsg = '';

                if (currentTheme === 'dark') {

                    nextTheme = 'glass';

                    toastMsg = 'Modo Cristal (Glass) activado 💎';

                } else if (currentTheme === 'glass') {

                    nextTheme = 'light';

                    toastMsg = 'Modo Claro activado ☀️';

                } else {

                    nextTheme = 'dark';

                    toastMsg = 'Modo Oscuro activado 🌙';

                }

                localStorage.setItem('appTheme', nextTheme);

                updateThemeButtonState(nextTheme);

                if (typeof showToast === 'function') {

                    showToast(toastMsg, "info");

                }

            });



            headerRight.appendChild(themeBtn);

        }



        if (!document.getElementById('btnLogout')) {

            const logoutBtn = document.createElement('button');

            logoutBtn.id = 'btnLogout';

            logoutBtn.className = 'header-utility-btn';

            logoutBtn.title = 'Cerrar Sesión';

            logoutBtn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i>';

            logoutBtn.style.marginLeft = '10px';

            logoutBtn.addEventListener('click', () => {

                localStorage.removeItem('currentUser');

                window.location.href = 'login.html';

            });

            headerRight.appendChild(logoutBtn);

        }



        const dbBtn = document.querySelector('button[aria-label="Base de datos"]');

        if (dbBtn) {

            dbBtn.title = "Sincronizar y Subir Todos los Reportes a la Nube (Supabase)";

            dbBtn.addEventListener('click', async () => {

                if (typeof showToast === 'function') showToast("Sincronizando reportes locales con la nube...", "info");

                await uploadAllLocalReportsToSupabase();

                await syncPatientsFromSupabase();

                applyFilters(false);

            });

        }

    }



    console.log("[Core] Inicializando Sistema Modular V2...");



    // 1. Inicializar Bases de Datos e Interfaz de Tabla
    initLocalDatabases();

    const syncVaultToPatientDb = () => {
        if (!isVaultMode || !window.JCVault || typeof window.JCVault.getRecords !== 'function') return;
        const vRecs = window.JCVault.getRecords();
        if (Array.isArray(vRecs)) {
            patientDatabase.length = 0;
            vRecs.forEach(r => patientDatabase.push(r));
            window.patientDatabase = patientDatabase;
        }
    };
    window._jcSyncVaultToMainDb = syncVaultToPatientDb;

    if (!isVaultMode) {
        initTableUI('tableBody');
    } else {
        syncVaultToPatientDb();
    }

    window.patientDatabase = patientDatabase;
    window.doctorsDatabase = doctorsDatabase;
    window.categoriesDatabase = categoriesDatabase;
    window.templatesDatabase = templatesDatabase;
    window.sortPatientArray = sortPatientArray;
    window.populateModalDoctorsSelect = populateModalDoctorsSelect;
    window.triggerAutomaticBackup = triggerAutomaticBackup;

    window.savePatient = async (pat) => {
        if (!pat) return null;
        if (isVaultMode && window.JCVault && typeof window.JCVault.saveRecord === 'function') {
            const saved = await window.JCVault.saveRecord(pat);
            syncVaultToPatientDb();
            if (typeof window._jcRenderVaultRecords === 'function') window._jcRenderVaultRecords();
            return saved || pat;
        }
        return savePatient(pat);
    };
    window.deletePatient = async (cod) => {
        if (isVaultMode && window.JCVault && typeof window.JCVault.deleteRecord === 'function') {
            const res = await window.JCVault.deleteRecord(cod);
            syncVaultToPatientDb();
            if (typeof window._jcRenderVaultRecords === 'function') window._jcRenderVaultRecords();
            return res;
        }
        return deletePatient(cod);
    };
    window.uploadAllLocalReportsToSupabase = uploadAllLocalReportsToSupabase;

    const applyFiltersSafe = (resetPage = false) => {
        if (isVaultMode) {
            syncVaultToPatientDb();
            if (typeof window._jcRenderVaultRecords === 'function') window._jcRenderVaultRecords();
            return;
        }
        return applyFilters(resetPage);
    };
    window.applyFilters = applyFiltersSafe;
    window.openPrintWindow = openPrintWindow;

    window.refreshPatientTable = (resetPage = false) => {
        applyFiltersSafe(resetPage);
        if (typeof window.loadContaduriaData === 'function') {
            window.loadContaduriaData();
        }
    };

    // Bootstrap incondicional directo 0ms aplicando SLA
    try {
        var pts = window.REAL_SUPABASE_PATIENTS || window.realSupabaseBackup || window.REAL_SUPABASE_BACKUP || [];
        var tbody = document.getElementById('tableBody');
        if (!isVaultMode && window.__localMergeReady === true && tbody && tbody.children.length === 0 && pts.length > 0 && !tbody.dataset.renderedBy) {

            var _gen = (window.__tableRenderGen = (window.__tableRenderGen || 0) + 1);
            var html = '';

            var displaySet = pts.slice(0);

            

            var parseKey = function(cod) {

                var codStr = String(cod || '').toUpperCase().trim();

                var sW = 3;

                if (codStr.includes('C-') || /C[-_\s0-9]|^C\d|\dC\d/.test(codStr)) sW = 2;

                else if (codStr.includes('I-') || /I[-_\s0-9]|^I\d|\dI\d/.test(codStr)) sW = 1;

                var m = codStr.match(/(?:20)?(\d{2})[^\d]*(\d+)([A-Z])?/);

                if (m) {

                    var y = parseInt(m[1], 10);

                    var n = parseInt(m[2], 10);

                    var sub = m[3] ? m[3].charCodeAt(0) - 64 : 0;
                    return y * 10000000000 + sW * 10000000 + n * 100 + sub;

                }

                var digits = codStr.replace(/\D/g, '');

                return digits ? parseInt(digits, 10) : 0;

            };



            // ORDENAMIENTO SLA INVIOLABLE: 🔴 INCONCLUSOS ARRIBA, 🟢 FIRMADOS ABAJO

            displaySet.sort(function(a, b) {

                var aFirm = a.firmado === true || a.firmado === 1 || String(a.firmado).toLowerCase() === 'true' || String(a.estado_firma || '').toLowerCase() === 'firmado' || String(a.estado_firma || '').toLowerCase() === 'validado' || String(a.estado || '').toLowerCase() === 'completado' || String(a.estado || '').toLowerCase() === 'listo';

                var bFirm = b.firmado === true || b.firmado === 1 || String(b.firmado).toLowerCase() === 'true' || String(b.estado_firma || '').toLowerCase() === 'firmado' || String(b.estado_firma || '').toLowerCase() === 'validado' || String(b.estado || '').toLowerCase() === 'completado' || String(b.estado || '').toLowerCase() === 'listo';

                

                if (aFirm !== bFirm) {

                    return aFirm ? 1 : -1; // Los no firmados (false) van primero (-1), los firmados (true) abajo (1)

                }

                

                var kA = parseKey(a.codAtencion || a.cod_atencion || a.codigo);

                var kB = parseKey(b.codAtencion || b.cod_atencion || b.codigo);

                return kB - kA; // Orden correlativo descendente secundario

            });



            displaySet = displaySet.slice(0, 30);



            displaySet.forEach(function(p, idx) {

                var dj = {};

                if (p.datos_json) { try { dj = typeof p.datos_json === 'string' ? JSON.parse(p.datos_json) : p.datos_json; } catch(e){} }

                var cod = String(p.codAtencion || p.cod_atencion || p.codigo || dj.codAtencion || dj.cod_atencion || dj.codigo || p.id || '').trim();

                var fecEnt = p.fecEntrega || p.fec_entrega || p.fecha_entrega || p.fechaInforme || p.fecha_informe || '---';

                var isFirm = p.firmado === true || p.firmado === 1 || String(p.firmado).toLowerCase() === 'true' || String(p.estado_firma || '').toLowerCase() === 'firmado' || String(p.estado_firma || '').toLowerCase() === 'validado' || String(p.estado || '').toLowerCase() === 'completado' || String(p.estado || '').toLowerCase() === 'listo';

                var dotColor = isFirm ? '#10b981' : '#ef4444';

                var dotClass = isFirm ? 'dot-green date-completed' : 'dot-red date-delay';

                var dotTitle = isFirm ? 'Informe firmado digitalmente y listo para descarga' : 'Informe no firmado / pendiente de validación médica';



                var medName = String(p.medSolicitante || p.med_solicitante || '---').replace(/[-|,/]*\s*\b(CMP|RNE|COP)\s*[:#.-]?\s*\d{0,6}/gi, '').replace(/\(\s*[\/\-|,\s]*\)/g, '').trim() || '---'; /* JC_CLEAN_MED */

                var clinicaName = String(p.clinica || p.institucion || p.sede || p.procedencia || '').trim();

                var medNorm = medName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

                if (!clinicaName || ['sin clinica', 'sin clínica', 'particular'].includes(clinicaName.toLowerCase())) {

                    if (medNorm.includes('escalante')) clinicaName = 'CLÍNICA SAN CLEMENTE';

                    else if (medNorm.includes('becerra') || medNorm.includes('ulfe') || medNorm.includes('munante') || medNorm.includes('arzapalo') || medNorm.includes('sanchez')) clinicaName = 'CLÍNICA CARRIÓN';

                    else if (medNorm.includes('saire') || medNorm.includes('bocangel')) clinicaName = 'CLÍNICA ALFA PREVENIR';

                    else if (medNorm.includes('marreros') || medNorm.includes('lloclla')) clinicaName = 'CLÍNICA LA MUJER';

                    else if (medNorm.includes('vilca')) clinicaName = 'CLÍNICA LA LUZ';

                    else if (medNorm.includes('casafranca')) clinicaName = 'ESSALUD';

                    else if (medNorm.includes('peralta')) clinicaName = 'HOSPITAL REGIONAL DE AYACUCHO';

                    else if (!clinicaName) clinicaName = 'PARTICULAR / SIN ESPECIFICAR';

                }



                html += '<tr>' +

                    '<td style="text-align:center;">' + (idx+1) + '</td>' +

                    '<td><div class="code-direct-text" style="font-weight:700;color:#38bdf8;">' + cod + '</div></td>' +

                    '<td>' + (p.dni || '---') + '</td>' +

                    '<td class="col-doctor" data-label="MÉDICO / SEDE">' +

                        '<div style="font-weight:700; color:#f1f5f9;">' + medName + '</div>' +

                        '<div class="table-clinica-subtext" style="display:block !important; font-size:0.72rem !important; font-weight:700 !important; color:#38bdf8 !important; margin-top:2px !important; text-transform:uppercase !important;">' +

                            '<i class="fa-solid fa-hospital" style="font-size:0.68rem; margin-right:3px; opacity:0.85;"></i>' + clinicaName +

                        '</div>' +

                    '</td>' +

                    '<td style="font-weight:600;">' + (p.paciente || '---') + '</td>' +

                    '<td>' + (p.especimen || '---') + '</td>' +

                    '<td>' + (p.fecRecepcion || '---') + '</td>' +

                    '<td style="text-align:center; white-space:nowrap;" data-label="ENTREGA">' +

                        '<div class="sla-delivery-container" title="' + dotTitle + '">' +

                            '<span class="sla-dot ' + dotClass + '" style="background-color: ' + dotColor + ' !important; box-shadow: 0 0 8px ' + dotColor + ' !important;"></span>' +

                            '<span class="sla-delivery-date">' + (fecEnt || '---') + '</span>' +

                        '</div>' +

                    '</td>' +

                    '<td class="col-actions" style="text-align:center;">' +

                        '<div class="action-hybrid-wrapper" style="display:inline-flex;gap:4px;">' +

                            ((typeof window !== 'undefined' && window._jcEsAdminActual && window._jcEsAdminActual()) ? ('<button type="button" class="action-btn edit-btn" data-cod="' + cod + '" data-action="editar|pdf|descargar_pdf" onclick="window.handleAction(\'editar\',\'' + cod + '\', event)" title="Modificar"><i class="fa-solid fa-pencil"></i></button>') : '') +
                            '<button type="button" class="action-btn preview-pdf-btn" data-cod="' + cod + '" data-action="editar|pdf|descargar_pdf" onclick="window.handleAction(\'pdf\',\'' + cod + '\', event)" title="Ver PDF"><i class="fa-solid fa-eye"></i></button>' +
                            '<button type="button" class="action-btn download-pdf-btn" data-cod="' + cod + '" data-action="editar|pdf|descargar_pdf" onclick="window.handleAction(\'descargar_pdf\',\'' + cod + '\', event)" title="Descargar PDF"><i class="fa-solid fa-download"></i></button>' +

                        '</div>' +

                    '</td>' +

                    '</tr>';

            });

            if (window.__tableRenderGen === _gen && !tbody.dataset.renderedBy) {
                tbody.dataset.renderedBy = 'main_bootstrap';
                tbody.dataset.renderGen = String(_gen);
                tbody.innerHTML = html;
            }

            var info = document.getElementById('patientsTableInfo');

            if (info && !window.JCVault) info.textContent = 'Mostrando 1 - 30 de ' + pts.length + ' registros';

        }

    } catch(e) {}



    window.openModal = openModal;

    window.populateEditorModal = populateEditorModal;

    window.openReportEditor = (cod) => {

        if (typeof openReportEditor === 'function') {

            try {

                return openReportEditor(cod);

            } catch(e) {

                console.warn("[Main] openReportEditor fallback:", e);

            }

        }

        return window.handleAction('editar', cod);

    };



    window.descargarPdfDirecto = (cod) => window.handleAction('descargar_pdf', cod);

    window.openMobileReportReader = openMobileReportReader;

    window.closeMobileReportReader = closeMobileReportReader;

    window.openClientSimulatorModal = openClientSimulatorModal;

    window.switchToClient = switchToClient;

    window.exitClientSimulation = exitClientSimulation;

    initClientSimulator();

    window.openGroqCopilotModal = openGroqCopilotModal;

    initGroqCopilot();

    window.saveSurgicalCaseToLRU = saveSurgicalCaseToLRU;

    window.getSurgicalCaseFromLRU = getSurgicalCaseFromLRU;

    window.getRecentSurgicalCasesLRU = getRecentSurgicalCasesLRU;



    let lastActionTime = 0;

    let lastActionCode = '';



    window.handleAction = (action, codAtencion, evt) => {

        if (!codAtencion || codAtencion === '---') {

            console.warn('[Main Engine] handleAction invocado sin código válido:', codAtencion);

            return;

        }

        if (evt && typeof evt.stopPropagation === 'function') {
            evt.stopPropagation();
        }



        const cleanCod = String(codAtencion).trim();

        const now = Date.now();

        if (now - lastActionTime < 200 && lastActionCode === `${action}_${cleanCod}`) {

            return;

        }

        lastActionTime = now;

        lastActionCode = `${action}_${cleanCod}`;



        if (action === 'mobile_reader' || action === 'ver_informe') {

            if (window.innerWidth > 768) {

                console.log(`[Main Engine] PC detectado (>768px). Delegando ver informe a PDF Oficial para código: ${cleanCod}`);

                openPrintWindow(cleanCod, false);

            } else {

                openMobileReportReader(cleanCod);

            }

            return;

        }



        if (action === 'descargar_pdf') {

            openPrintWindow(cleanCod, true);

        } else if (action === 'pdf') {

            openPrintWindow(cleanCod, false);

        } else if (action === 'editar' || action === 'ver' || action === 'editar_restringido') {

            console.log(`[Main Engine] Abriendo modal instantáneo (0ms) para ${action} con código ${cleanCod}`);

            if (isVaultMode) syncVaultToPatientDb();

            const cleanLower = cleanCod.toLowerCase();
            const cleanNoHyphen = cleanLower.replace(/[-_\s]/g, '');

            let initialPatient = (isVaultMode && window.JCVault && typeof window.JCVault.getRecord === 'function')
                ? window.JCVault.getRecord(cleanCod)
                : null;

            const candidates = Array.isArray(patientDatabase) && patientDatabase.length > 0 ? patientDatabase : (window.patientDatabase || []);
            if (!initialPatient) {
                initialPatient = candidates.find(x => {
                    const code = String(x.codAtencion || x.cod_atencion || '').trim().toLowerCase();
                    return code === cleanLower || code.replace(/[-_\s]/g, '') === cleanNoHyphen;
                });
            }



            if (!initialPatient && typeof window !== 'undefined') {

                const backupList = window.REAL_SUPABASE_PATIENTS || window.realSupabaseBackup || window.REAL_SUPABASE_BACKUP || [];

                if (Array.isArray(backupList)) {

                    initialPatient = backupList.find(x => {

                        const code = String(x.codAtencion || x.cod_atencion || '').trim().toLowerCase();

                        return code === cleanLower || code.replace(/[-_\s]/g, '') === cleanNoHyphen;

                    });

                }

            }



            if (!initialPatient) {

                try {

                    const localSaved = localStorage.getItem(`patient_${cleanCod}`) || localStorage.getItem(`report_${cleanCod}`);

                    if (localSaved) initialPatient = JSON.parse(localSaved);

                } catch(e) {}

            }



            if (!initialPatient) {

                initialPatient = { codAtencion: cleanCod };

            }



            if (typeof window !== 'undefined' && Array.isArray(window.REAL_SUPABASE_PATIENTS)) {

                const bkp = window.REAL_SUPABASE_PATIENTS.find(b => {

                    const bCode = String(b.codAtencion || b.cod_atencion || b.codigo || '').trim().toLowerCase();

                    return bCode === cleanLower || bCode.replace(/[-_\s]/g, '') === cleanNoHyphen;

                });

                if (bkp && !initialPatient.modificado) {

                    if (!initialPatient.macroDesc) initialPatient.macroDesc = bkp.macroDesc || bkp.macro_desc || '';

                    if (!initialPatient.microDesc) initialPatient.microDesc = bkp.microDesc || bkp.micro_desc || '';

                    if (!initialPatient.diagnostico) initialPatient.diagnostico = bkp.diagnostico || bkp.diag || '';

                    if (!initialPatient.especimen) initialPatient.especimen = bkp.especimen || bkp.muestra || '';

                    if (!initialPatient.paciente) initialPatient.paciente = bkp.paciente || '';

                    if (!initialPatient.nombres) initialPatient.nombres = bkp.nombres || '';

                    if (!initialPatient.apellidos) initialPatient.apellidos = bkp.apellidos || '';

                    if (!initialPatient.nomPaciente) initialPatient.nomPaciente = bkp.nomPaciente || bkp.nombres || '';

                    if (!initialPatient.apePaciente) initialPatient.apePaciente = bkp.apePaciente || bkp.apellidos || '';

                    if (initialPatient.edad === undefined || initialPatient.edad === null || initialPatient.edad === '' || initialPatient.edad === '0') initialPatient.edad = bkp.edad;

                    if (!initialPatient.sexo) initialPatient.sexo = bkp.sexo;

                    if (!initialPatient.dni) initialPatient.dni = bkp.dni || '0';

                    if (!initialPatient.medSolicitante) initialPatient.medSolicitante = bkp.medSolicitante || bkp.med_solicitante || bkp.doctor || '';

                    if (!initialPatient.med_solicitante) initialPatient.med_solicitante = bkp.med_solicitante || bkp.medSolicitante || '';

                    if (!initialPatient.clinica) initialPatient.clinica = bkp.clinica || '';

                    if (!initialPatient.fecRegistro) initialPatient.fecRegistro = bkp.fecRegistro || bkp.fecha_ingreso || '';

                    if (!initialPatient.fecha_ingreso) initialPatient.fecha_ingreso = bkp.fecha_ingreso || bkp.fecRegistro || '';

                    if (!initialPatient.fecEntrega) initialPatient.fecEntrega = bkp.fecEntrega || bkp.fecha_informe || '';

                    if (!initialPatient.fecha_informe) initialPatient.fecha_informe = bkp.fecha_informe || bkp.fecEntrega || '';

                    if (!initialPatient.img01) initialPatient.img01 = bkp.img01 || bkp.foto_macro_url || '';

                    if (!initialPatient.img01_base64) initialPatient.img01_base64 = bkp.img01_base64 || '';

                }

            }



            try {

                populateEditorModal(initialPatient);

            } catch (errPop) {

                console.error("[Main Engine] Error al poblar modal inicial:", errPop);

            }

            openModal('reportEditorModalOverlay');



            if (action === 'editar_restringido') {

                const reMacro = document.getElementById('re_macroDesc');

                const reMicro = document.getElementById('re_microDesc');

                const reDiag = document.getElementById('re_diagnostico');

                const btnFirma = document.getElementById('re_btnFirma') || document.getElementById('reBtnFirma');

                if (reMacro) reMacro.contentEditable = "false";

                if (reMicro) reMicro.contentEditable = "false";

                if (reDiag) reDiag.contentEditable = "false";

                if (btnFirma) btnFirma.style.display = "none";

                if (typeof showToast === 'function') showToast("Modo Edición Restringida: Solo Nombre y Fechas permitidos", "info");

            }



            if (!isVaultMode) (async () => {
                try {
                    const fullPatient = await fetchFullPatientDetails(cleanCod);

                    if (fullPatient) {

                        const modalEl = document.getElementById('reportEditorModalOverlay');

                        const codInput = document.getElementById('re_codAtencion');

                        const curEditorCod = (codInput ? codInput.value : (window.currentEditingPatient ? window.currentEditingPatient.codAtencion : '')).trim().toLowerCase().replace(/[-_\s]/g, '');

                        if (modalEl && modalEl.classList.contains('active') && curEditorCod === cleanNoHyphen) {

                            const solVal = fullPatient.solicitudInforme || fullPatient.solicitud_informe;

                            if (solVal) {

                                window.currentUploadedFileBase64 = solVal;

                                window.currentUploadedFileUrl = solVal;

                                if (window.currentEditingPatient) {

                                    window.currentEditingPatient.solicitudInforme = solVal;

                                    window.currentEditingPatient.solicitud_informe = solVal;

                                }

                                const fileStatus = document.getElementById('re_fileStatus');

                                if (fileStatus) fileStatus.textContent = "✅ Solicitud cargada (recuperada)";

                            }



                            if (!window.hasUnsavedEditorEdits) {

                                const _m=document.getElementById("re_macroDesc"); const _mi=document.getElementById("re_microDesc"); const _d=document.getElementById("re_diagnostico"); const _empty=!((_m&&_m.textContent.trim())||(_mi&&_mi.textContent.trim())||(_d&&_d.textContent.trim())); if(_empty) populateEditorModal(fullPatient);

                            } else {

                                if (window.currentEditingPatient) {

                                    if (fullPatient.img01 && !window.currentEditingPatient.img01) window.currentEditingPatient.img01 = fullPatient.img01;

                                    if (fullPatient.img02 && !window.currentEditingPatient.img02) window.currentEditingPatient.img02 = fullPatient.img02;

                                    if (fullPatient.macro360 && !window.currentEditingPatient.macro360) window.currentEditingPatient.macro360 = fullPatient.macro360;

                                }

                            }



                            if (action === 'editar_restringido') {

                                const reMacro = document.getElementById('re_macroDesc');

                                const reMicro = document.getElementById('re_microDesc');

                                const reDiag = document.getElementById('re_diagnostico');

                                const btnFirma = document.getElementById('re_btnFirma') || document.getElementById('reBtnFirma');

                                if (reMacro) reMacro.contentEditable = "false";

                                if (reMicro) reMicro.contentEditable = "false";

                                if (reDiag) reDiag.contentEditable = "false";

                                if (btnFirma) btnFirma.style.display = "none";

                            }

                        }

                    }

                } catch (e) {

                    console.warn("[Main Engine] Aviso cargando detalles secundarios:", e);

                }

            })();



        } else if (action === 'eliminar') {
            let isAdminUser = false;
            try {
                const cu = JSON.parse(sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser') || 'null');
                const au = JSON.parse(localStorage.getItem('reportes_api_user') || 'null');
                isAdminUser = Boolean(
                    (typeof window._jcEsAdminActual === 'function' && window._jcEsAdminActual()) ||
                    (cu && (cu.perfil === 'Administrador' || cu.role === 'Administrador' || cu.apiRole === 'admin')) ||
                    (au && au.rol === 'admin')
                );
            } catch (_) {}
            if (!isAdminUser) {
                if (typeof showToast === 'function') showToast("Acceso denegado: solo el administrador puede eliminar.", "error");
                else alert("Acceso denegado: solo el administrador puede eliminar.");
                return;
            }
            if (!confirm(`¿Está seguro de eliminar permanentemente el informe ${cleanCod}?`)) return;
            Promise.resolve(typeof window.deletePatient === 'function' ? window.deletePatient(cleanCod) : (typeof deletePatient === 'function' ? deletePatient(cleanCod) : { ok: false }))
                .then(() => {
                    if (typeof renderTable === 'function') renderTable();
                    if (typeof showToast === 'function') showToast(`Informe ${cleanCod} eliminado correctamente.`, "success");
                })
                .catch(err => {
                    if (typeof showToast === 'function') showToast(`Error al eliminar ${cleanCod}: ${err && err.message ? err.message : err}`, "error");
                });
        } else if (action === 'solicitar_correccion') {

            const nuevoNombre = prompt("Ingrese el nombre corregido del paciente:");

            if (!nuevoNombre || !nuevoNombre.trim()) return;

            const paciente = patientDatabase.find(p => String(p.codAtencion || p.cod_atencion) === cleanCod);

            if (paciente) {

                paciente.solicitud_correccion = {

                    nombre_solicitado: nuevoNombre.trim().toUpperCase(),

                    fecha_solicitud: new Date().toISOString(),

                    estado: 'pendiente'

                };

                (window.savePatient || savePatient)(paciente);

                if (typeof showToast === 'function') showToast("Solicitud de corrección enviada con éxito al patólogo", "success");

                if (typeof renderTable === 'function') renderTable();

            }

        }

    };



    window.aceptarCorreccionYRefirmar = function(codAtencion) {

        const paciente = patientDatabase.find(p => String(p.codAtencion) === String(codAtencion));

        if (paciente && paciente.solicitud_correccion) {

            const nombreNuevo = paciente.solicitud_correccion.nombre_solicitado;

            paciente.paciente = nombreNuevo;

            paciente.firmado = true;

            paciente.estado = 'Completado';

            paciente.solicitud_correccion.estado = 'aprobado';

            (window.savePatient || savePatient)(paciente);

            if (typeof showToast === 'function') showToast(`Nombre corregido a "${nombreNuevo}" y re-firmado en 0.5s`, "success");

            if (typeof renderTable === 'function') renderTable();

        }

    };



    window.rechazarCorreccion = function(codAtencion) {

        const paciente = patientDatabase.find(p => String(p.codAtencion) === String(codAtencion));

        if (paciente && paciente.solicitud_correccion) {

            paciente.solicitud_correccion.estado = 'rechazado';

            (window.savePatient || savePatient)(paciente);

            if (typeof showToast === 'function') showToast("Solicitud de corrección rechazada", "info");

            if (typeof renderTable === 'function') renderTable();

        }

    };



    let lastFocusSyncTime = Date.now();
    if (!isVaultMode) {
        syncPatientsFromSupabase(400);
        syncTemplatesFromSupabase();
        syncCategoriesFromSupabase();
        subscribePatientsRealtime();
        updateSyncStatusUI();

        setTimeout(() => {
            syncPatientsFromSupabase();
            processSyncQueue();
        }, 1200);
    }



    let n8nPollingFailures = 0;

    let n8nPollingIntervalId = null;

    const MAX_N8N_FAILURES = 3;



    window.resetSovereignPolling = () => { n8nPollingFailures = 0; };
    window.autoRefrescarTablaSoberana = autoRefrescarTablaSoberana;
    async function autoRefrescarTablaSoberana(forceReload = false) {
  if (typeof window !== 'undefined' && (window.JCVault || localStorage.getItem('jc_vault_session_v1') || sessionStorage.getItem('jc_vault_session_v1'))) { return; }
        if (forceReload) n8nPollingFailures = 0;
        if (n8nPollingFailures >= MAX_N8N_FAILURES) return false;
        try {
            const _tok = ((typeof sessionStorage !== 'undefined' && sessionStorage.getItem('reportes_api_token')) || (typeof localStorage !== 'undefined' && localStorage.getItem('jc_api_token')) || '').trim();
            if (!_tok) return false;

            let _uMB = ((typeof window !== 'undefined' && (window.API_BASE_URL || (window.LOCAL_DB_CONFIG && window.LOCAL_DB_CONFIG.apiBase))) || ((typeof location !== 'undefined' && (location.hostname === '127.0.0.1' || location.hostname === 'localhost')) ? 'http://127.0.0.1:8010' : ''));
            if (!_uMB && typeof window !== 'undefined' && typeof window.resolveApiBaseUrl === 'function') {
                try { _uMB = await window.resolveApiBaseUrl(); } catch (_e) {}
            }
            const _uMain = (_uMB && _tok) ? String(_uMB).replace(/\/+$/, '') + '/webhook/obtener-pacientes?limit=7000' : '';
            if (!_uMain) return false;

            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;
            const res = await fetch(_uMain, {
                method: 'GET',
                headers: { 'Accept': 'application/json', 'X-Reportes-Token': _tok, 'Authorization': 'Bearer ' + _tok },
                signal: controller ? controller.signal : undefined
            }).catch(() => null);
            if (timeoutId) clearTimeout(timeoutId);

            if (res && (res.status === 401 || res.status === 403)) {
                return false;
            }

            if (res && res.ok) {
                n8nPollingFailures = 0;
                const data = await res.json();
                if (data && Array.isArray(data.pacientes)) {
                    let hayNovedades = false;
                    const parsedList = [];
                    data.pacientes.forEach(raw => {
                        let p = raw;
                        if (raw.datos_json && typeof raw.datos_json === 'string') {
                            try { p = Object.assign({}, raw, JSON.parse(raw.datos_json)); } catch (e) {}
                        }
                        if (p.payload && typeof p.payload === 'string' && p.payload.trim().startsWith('{')) {
                            try { p = Object.assign({}, JSON.parse(p.payload), p); } catch (e) {}
                        }
                        const rawCod = String(p.codAtencion || p.cod_atencion || p.codigo_atencion || p.codigo || p.id || '').trim();
                        if (!rawCod) return;
                        p.codAtencion = rawCod;
                        parsedList.push(p);
                    });

                    if (forceReload || patientDatabase.length <= 20) {
                        patientDatabase.length = 0;
                        parsedList.forEach(p => patientDatabase.push(p));
                        hayNovedades = true;
                    } else {
                        parsedList.forEach(p => {
                            const cod = (p.codAtencion || p.cod_atencion || p.codigo || '').trim().toUpperCase();
                            const idx = patientDatabase.findIndex(x => (x.codAtencion || x.cod_atencion || x.codigo || '').trim().toUpperCase() === cod);
                            if (idx !== -1) {
                                const actual = patientDatabase[idx];
                                const actNom = String(actual.paciente || actual.nombres || '').toUpperCase();
                                const esProvisional = actNom.includes('POR IDENTIFICAR') || actNom.includes('CASO ') || actNom.includes('SIN NOMBRE') || !actNom;
                                const n8nNom = String(p.paciente || p.nombres || p.apellidos || '').trim();
                                if ((esProvisional && n8nNom && !n8nNom.toUpperCase().includes('POR IDENTIFICAR')) || (p.diagnostico && p.diagnostico !== actual.diagnostico) || (!actual.especimen && p.especimen) || (!actual.fecRecepcion && p.fecRecepcion) || (!actual.dni && p.dni)) {
                                    Object.assign(actual, p);
                                    hayNovedades = true;
                                }
                            } else {
                                patientDatabase.unshift(p);
                                hayNovedades = true;
                            }
                        });
                    }

                    if (hayNovedades) {
                        sortPatientArray(patientDatabase);
                        safeSetLocalStorage('patientDatabaseLocal', JSON.stringify(patientDatabase));
                        if (typeof window !== 'undefined') window.__tableRenderGen = (window.__tableRenderGen || 0) + 1;
                        if (typeof window.refreshPatientTable === 'function') {
                            window.refreshPatientTable(forceReload);
                        } else if (typeof applyFilters === 'function') {
                            applyFilters(forceReload);
                        }
                    }
                    window.__API_SYNC_STATUS = { state: 'OK', httpStatus: 200, count: parsedList.length, message: 'Sincronizado', updatedAt: new Date().toISOString() };
                    if (typeof window.updateApiSyncBanner === 'function') window.updateApiSyncBanner();
                    return true;
                }
            } else {
                n8nPollingFailures++;
            }
        } catch (e) {
            n8nPollingFailures++;
        }
        return false;
    }



    n8nPollingIntervalId = setInterval(() => {

        if (document.hidden) return;

        if (typeof window !== 'undefined' && window.SUPABASE_SOVEREIGN_MODE && n8nPollingFailures < MAX_N8N_FAILURES) {

            autoRefrescarTablaSoberana();

        }

    }, 15000);



    setInterval(() => {

        if (document.hidden || !navigator.onLine) return;

        processSyncQueue();

        if (!window._silentRefreshTimer) {

            fetchDeltaUpdates();

        }

    }, 20000);



    window.addEventListener('online', () => {

        console.log("[Network] Conexión restablecida. Procesando cola y sincronizando...");

        processSyncQueue();

        fetchDeltaUpdates();

        lastFocusSyncTime = Date.now();

    });



    window.addEventListener('focus', () => {

        processSyncQueue();

        if (Date.now() - lastFocusSyncTime > 4000) {

            lastFocusSyncTime = Date.now();

            fetchDeltaUpdates();

        }

    });



    document.addEventListener('visibilitychange', () => {

        if (document.visibilityState === 'visible') {

            processSyncQueue();

            if (Date.now() - lastFocusSyncTime > 4000) {

                lastFocusSyncTime = Date.now();

                fetchDeltaUpdates();

            }

        }

    });



    let resizeTimer = null;

    let lastWindowWidth = typeof window !== 'undefined' ? window.innerWidth : 0;

    window.addEventListener('resize', () => {

        if (window.innerWidth === lastWindowWidth) return;

        lastWindowWidth = window.innerWidth;

        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(() => {

            if (typeof applyFilters === 'function') applyFilters(false);

        }, 250);

    });



    setInterval(() => {

        if (navigator.onLine) {

            syncPatientsFromSupabase(150);

        }

    }, 300000);



    window._lastRemoteSyncSig = null;

    let pollAdaptiveTimer = null;



    async function pollSupabaseBackup() {

        if (!navigator.onLine) {

            scheduleNextPoll();

            return;

        }

        try {

            if (typeof fetchDeltaUpdates === 'function') {

                await fetchDeltaUpdates();

            }

        } catch (err) {

            console.warn('[Adaptive Sync] Fallo de polling delta:', err);

        }

        scheduleNextPoll();

    }



    function scheduleNextPoll() {

        clearTimeout(pollAdaptiveTimer);

        const interval = document.visibilityState === 'visible' ? 10000 : 45000;

        pollAdaptiveTimer = setTimeout(pollSupabaseBackup, interval);

    }



    if (!isVaultMode) {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                scheduleNextPoll();
            }
        });
        scheduleNextPoll();
    }



    const _jcHasVaultSession = !(window.JCVault && typeof window.JCVault.getSession === 'function') || Boolean(window.JCVault.getSession());
    if (_jcHasVaultSession) {
        loadDoctorsData().then(() => {
            populateModalDoctorsSelect();
        }).catch(err => {
            console.error("[Core] Error al cargar médicos para autocompletar:", err);
        });
    }



    try { initModalListeners(); } catch (eMod) { console.error('[Main] Error en initModalListeners:', eMod); }

    try { initReportEditorLogic(); } catch (eEd) { console.error('[Main] Error en initReportEditorLogic:', eEd); }

    try { initAdminUI(); } catch (eAdm) { console.error('[Main] Error en initAdminUI:', eAdm); }

    if (typeof window.loadContaduriaData === 'function') {

        window.loadContaduriaData();

    }



    const btnBuscar = document.getElementById('btnBuscarReportes');

    if (btnBuscar) {

        btnBuscar.addEventListener('click', () => applyFilters(true));

    }



    let filterDebounceTimer = null;

    const filterInputIds = ['codAtencion', 'nomPaciente', 'apePaciente', 'dni', 'medSolicitante', 'filterClinica', 'fecInicio', 'fecFinal'];

    filterInputIds.forEach(id => {

        const el = document.getElementById(id);

        if (el) {

            el.addEventListener('input', () => {

                clearTimeout(filterDebounceTimer);

                filterDebounceTimer = setTimeout(() => {

                    applyFilters(true);

                }, 150);

            });

        }

    });



    ['m_edad', 're_edad'].forEach(id => {

        const el = document.getElementById(id);

        if (el) {

            el.addEventListener('blur', () => {

                const val = el.value.trim();

                if (!val || val === '0') {

                    el.value = '--';

                }

            });

            el.addEventListener('focus', () => {

                if (el.value.trim() === '--') {

                    el.value = '';

                }

            });

        }

    });



    ['dni', 'm_dni', 're_dni'].forEach(id => {

        const el = document.getElementById(id);

        if (el) {

            const sanitize = () => {

                const val = el.value;

                if (!val) return;

                if (/[^0-9]/.test(val) || val.length > 8) {

                    const start = el.selectionStart;

                    const clean = val.replace(/[^0-9]/g, '').slice(0, 8);

                    if (val !== clean) {

                        el.value = clean;

                        if (start !== null && document.activeElement === el) {

                            const newPos = Math.min(start, clean.length);

                            el.setSelectionRange(newPos, newPos);

                        }

                    }

                }

            };

            el.addEventListener('input', sanitize);

            el.addEventListener('paste', () => setTimeout(sanitize, 0));

        }

    });



    let lastTabSyncTime = 0;

    const tabButtons = document.querySelectorAll('.services-tabs .tab-btn[data-service]');



    window.switchServiceTab = function(serviceId, clickedBtn) {

        if (!serviceId || (serviceId !== 'Q' && serviceId !== 'C' && serviceId !== 'I' && serviceId !== 'D')) return;

        sessionStorage.setItem('manualServiceSelected', 'true');

        const tabBtns = document.querySelectorAll('.services-tabs .tab-btn[data-service]');

        tabBtns.forEach(btn => btn.classList.remove('active'));

        if (clickedBtn) {

            clickedBtn.classList.add('active');

        } else {

            const targetBtn = document.querySelector(`.services-tabs .tab-btn[data-service="${serviceId}"]`);

            if (targetBtn) targetBtn.classList.add('active');

        }



        const mobilePillsContainer = document.getElementById('mobileFilterPills');

        if (mobilePillsContainer) {

            mobilePillsContainer.querySelectorAll('.mobile-filter-pill').forEach(p => {

                const pf = p.getAttribute('data-pill-filter');

                if (pf === 'service-Q' || pf === 'service-C') {

                    p.classList.toggle('active', pf === `service-${serviceId}`);

                }

            });

        }



        setCurrentService(serviceId);

        applyFilters(true);

    };



    tabButtons.forEach(button => {

        button.addEventListener('click', () => {

            const srv = button.getAttribute('data-service');

            if (srv) {

                window.switchServiceTab(srv, button);

                const now = Date.now();

                if (!isVaultMode && (now - lastTabSyncTime > 15000)) {

                    lastTabSyncTime = now;

                    syncPatientsFromSupabase();

                }

            }

        });

    });



    const btnNuevoPaciente = document.getElementById('btnNuevoPaciente');

    window.prepareRegistrationModal = prepareRegistrationModal;



    function prepareRegistrationModal() {

        openModal('registrationModalOverlay');

        const mTipoServ = document.getElementById('m_tipoServicio');

        const mCodAtn = document.getElementById('m_codAtencion');

        if (mTipoServ && mCodAtn) {

            if (!mTipoServ.value || mTipoServ.value === 'SELECCIONAR') {

                const activeTab = document.querySelector('.tab-btn.active');

                const srv = activeTab ? activeTab.getAttribute('data-service') : 'Q';

                mTipoServ.value = srv === 'C' ? 'PAPANICOLAOU' : 'EXAMEN DE MUESTRA POR HE';

            }

            if (typeof window.getNextAttentionCode === 'function') {

                mCodAtn.value = window.getNextAttentionCode(mTipoServ.value);

            }

        }

    }



    if (btnNuevoPaciente) {

        btnNuevoPaciente.addEventListener('click', prepareRegistrationModal);

    }



    const btnSidebarRegistro = document.getElementById('sidebarBtnRegistroPacientes');

    if (btnSidebarRegistro) {

        btnSidebarRegistro.addEventListener('click', (e) => {

            e.preventDefault();

            prepareRegistrationModal();

        });

    }



    const btnRespaldoPacientes = document.getElementById('btnRespaldoPacientes');

    if (btnRespaldoPacientes) {

        btnRespaldoPacientes.addEventListener('click', () => {

            try {

                const backupData = JSON.stringify(patientDatabase, null, 2);

                const blob = new Blob([backupData], { type: 'application/json' });

                const url = URL.createObjectURL(blob);

                const a = document.createElement('a');

                a.href = url;

                a.download = `respaldo_pacientes_${new Date().toISOString().slice(0, 10)}.json`;

                document.body.appendChild(a);

                a.click();

                document.body.removeChild(a);

                URL.revokeObjectURL(url);

                showToast('Respaldo JSON descargado con éxito', 'success');

            } catch(e) {

                console.error(e);

                showToast('Error al generar el respaldo', 'error');

            }

        });

    }



    const closeHeaderBtn = document.getElementById('closeHeaderBtn');

    if (closeHeaderBtn) {

        closeHeaderBtn.addEventListener('click', () => {

            closeModal('registrationModalOverlay');

            if (typeof window.updateReopenSidebarState === 'function') {

                window.updateReopenSidebarState();

            }

        });

    }



    const btnSalir = document.getElementById('m_btnSalir');

    if (btnSalir) {

        btnSalir.addEventListener('click', () => {

            closeModal('registrationModalOverlay');

            if (typeof window.updateReopenSidebarState === 'function') {

                window.updateReopenSidebarState();

            }

        });

    }



    const btnLlenarInformeCompleto = document.getElementById('m_btnLlenarInformeCompleto');

    if (btnLlenarInformeCompleto) {

        btnLlenarInformeCompleto.addEventListener('click', () => {

            const mTipo = document.getElementById('m_tipoServicio')?.value || 'EXAMEN DE MUESTRA POR HE';

            const mCod = document.getElementById('m_codAtencion')?.value?.trim() || (typeof window.getNextAttentionCode === 'function' ? window.getNextAttentionCode(mTipo) : 'Q-2026-NUEVO');

            const mDni = document.getElementById('m_dni')?.value?.trim() || '';

            const mNom = document.getElementById('m_nombres')?.value?.trim() || '';

            const mApe = document.getElementById('m_apellidos')?.value?.trim() || '';

            const mEdad = document.getElementById('m_edad')?.value?.trim() || '';

            const mSex = document.getElementById('m_sexo')?.value || '';

            const mTel = document.getElementById('m_telefono')?.value?.trim() || '';

            const mMed = document.getElementById('m_medSolicitante')?.value?.trim() || '';

            const mMuestra = document.getElementById('m_telContacto')?.value?.trim() || '';

            const rawMClinica = document.getElementById('m_clinica')?.value?.trim() || '';

            const mClinica = (!rawMClinica || ['sin clinica', 'sin clínica', 'sin clinica definida', 'sin clínica definida', 'clinica no conocida', 'clínica no conocida'].includes(rawMClinica.toLowerCase())) ? 'SIN CLINICA DEFINIDA' : rawMClinica;

            const mFecReg = document.getElementById('m_fecRegistro')?.value || new Date().toISOString().split('T')[0];

            const mFecEnt = document.getElementById('m_fecEntrega')?.value || '';

            const mMotivo = document.getElementById('m_motivo')?.value?.trim() || document.getElementById('m_motivoEstudio')?.value?.trim() || document.getElementById('m_diagnostico_clinico')?.value?.trim() || '';



            const newPatientData = {

                codAtencion: mCod,

                dni: mDni,

                nombres: mNom,

                apellidos: mApe,

                paciente: mApe && mNom ? `${mApe}, ${mNom}` : (mNom || mApe || ''),

                edad: mEdad,

                sexo: normalizeSexo(mSex, mMuestra, mApe && mNom ? `${mApe}, ${mNom}` : (mNom || mApe || '')),

                telefono: mTel,

                telContacto: mMuestra,

                especimen: mMuestra,

                medSolicitante: mMed,

                motivoEstudio: mMotivo,

                clinica: mClinica,

                fecRegistro: mFecReg,

                fecEntrega: mFecEnt,

                casetes: 1,

                diagnostico: '',

                macroDesc: '',

                microDesc: '',

                img01: '',

                img02: '',

                solicitudInforme: window.m_ordenServicioCapturedDataUrl || window.currentUploadedFileBase64 || ''

            };



            closeModal('registrationModalOverlay');

            document.querySelectorAll('#btnSidebarRecuperarFicha').forEach(b => b.style.setProperty('display', 'none', 'important'));

            populateEditorModal(newPatientData);

            openModal('reportEditorModalOverlay');



            if (typeof showToast === 'function') {

                showToast('Datos transferidos: Ahora puede llenar Macroscopía, Microscopía, Diagnóstico e Imágenes.', 'success');

            }

        });

    }



    window.openNewReportModal = function() {

        let nextCode = 'Q-2026-001';

        if (typeof window.getNextAttentionCode === 'function') {

            nextCode = window.getNextAttentionCode('EXAMEN DE MUESTRA POR HE');

        }

        const emptyPatient = {

            codAtencion: nextCode,

            nombres: '',

            apellidos: '',

            edad: '',

            sexo: '',

            dni: '',

            telefono: '',

            fContacto: '',

            telContacto: '',

            medSolicitante: '',

            motivoEstudio: '',

            fecRegistro: new Date().toISOString().split('T')[0],

            fecEntrega: '',

            clinica: '',

            casetes: 1,

            macroDesc: '',

            microDesc: '',

            diagnostico: '',

            img01: '',

            img02: ''

        };

        try {

            populateEditorModal(emptyPatient);

            openModal('reportEditorModalOverlay');

        } catch(err) {

            console.error("Error al abrir nuevo informe:", err);

        }

    };



    window.cerrarSesion = function() {

        if (confirm("¿Desea cerrar la sesión de su cuenta?")) {

            localStorage.removeItem('currentUser');

            sessionStorage.clear();

            window.location.href = 'login.html?logout=true';

        }

    };



    const urlParams = new URLSearchParams(window.location.search);

    const viewParam = urlParams.get('view');

    if (viewParam) {

        const targetBtn = document.querySelector(`.nav-item-btn[data-target="${viewParam}"]`);

        if (targetBtn) {

            targetBtn.click();

        }

    }



    const rawEditCod = urlParams.get('edit');

    const editCod = (rawEditCod && typeof rawEditCod === 'string' && rawEditCod.trim() !== '' && rawEditCod.trim() !== 'null' && rawEditCod.trim() !== 'undefined') ? rawEditCod.trim() : null;

    const rawDirectCod = urlParams.get('cod') || urlParams.get('codigo') || urlParams.get('id');

    const directCod = (rawDirectCod && typeof rawDirectCod === 'string' && rawDirectCod.trim() !== '' && rawDirectCod.trim() !== 'null' && rawDirectCod.trim() !== 'undefined') ? rawDirectCod.trim() : null;



    if (editCod) {

        setTimeout(() => {

            if (typeof window.handleAction === 'function') {

                window.handleAction('editar', editCod);

            }

        }, 300);

    } else if (directCod) {

        setTimeout(() => {

            if (typeof window.handleAction === 'function') {

                window.handleAction('mobile_reader', directCod);

            } else if (typeof window.openMobileReportReader === 'function') {

                window.openMobileReportReader(directCod);

            }

        }, 350);

    } else {

        const editorModal = document.getElementById('reportEditorModalOverlay');

        if (editorModal && editorModal.classList.contains('active')) {

            editorModal.classList.remove('active');

            editorModal.style.display = 'none';

        }

    }



    if (urlParams.has('edit') || urlParams.has('cod') || urlParams.has('codigo') || urlParams.has('id')) {

        try {

            if (window.history && typeof window.history.replaceState === 'function') {

                const cleanParams = new URLSearchParams(window.location.search);

                cleanParams.delete('edit');

                cleanParams.delete('cod');

                cleanParams.delete('codigo');

                cleanParams.delete('id');

                const remaining = cleanParams.toString();

                const cleanUrl = window.location.pathname + (remaining ? '?' + remaining : '') + (window.location.hash || '');

                window.history.replaceState({}, document.title, cleanUrl);

                console.log('[Main Engine] Parámetros de edición/código de URL consumidos y limpiados con replaceState.');

            }

        } catch (eUrlClean) {

            console.warn('[Main Engine] No se pudo limpiar parámetros de URL con replaceState:', eUrlClean);

        }

    }



    window.startRecording = (inputId) => {

        startDictation(inputId);

    };

    window.toggleDictation = (inputId) => {

        startDictation(inputId);

    };



    window.initBoletasModule = initBoletasModule;

    window.getStoredEmpresas = getStoredEmpresas;

    window.getStoredBoletas = getStoredBoletas;

    window.generateBoletaPDF = generateBoletaPDF;

    window.renderEmpresasSelect = renderEmpresasSelect;

    window.renderEmpresasTable = renderEmpresasTable;

    window.renderBoletasTable = renderBoletasTable;



    window.switchBoletasTab = (tabName) => {

        const tabs = ['emitir', 'historial', 'empresas'];

        tabs.forEach(t => {

            const btn = document.getElementById(`tabBtn${t.charAt(0).toUpperCase() + t.slice(1)}${t === 'emitir' ? 'Boleta' : (t === 'historial' ? 'Boletas' : '')}`);

            const content = document.getElementById(`boletasTab${t.charAt(0).toUpperCase() + t.slice(1)}`);

            if (btn) btn.classList.remove('active');

            if (content) content.style.display = 'none';

        });



        if (tabName === 'emitir') {

            document.getElementById('tabBtnEmitirBoleta')?.classList.add('active');

            const c = document.getElementById('boletasTabEmitir');

            if (c) c.style.display = 'block';

            renderEmpresasSelect();

        } else if (tabName === 'historial') {

            document.getElementById('tabBtnHistorialBoletas')?.classList.add('active');

            const c = document.getElementById('boletasTabHistorial');

            if (c) c.style.display = 'block';

            renderBoletasTable();

        } else if (tabName === 'empresas') {

            document.getElementById('tabBtnCatalogoEmpresas')?.classList.add('active');

            const c = document.getElementById('boletasTabEmpresas');

            if (c) c.style.display = 'block';

            renderEmpresasTable();

        }

    };



    window.abrirBoletasDesdeInforme = function() {

        const clinica = (document.getElementById('re_clinica')?.value || '').trim();

        const codAtencion = (document.getElementById('re_codAtencion')?.value || '').trim();

        const ape = (document.getElementById('re_apePaciente')?.value || '').trim();

        const nom = (document.getElementById('re_nomPaciente')?.value || '').trim();

        const paciente = `${ape} ${nom}`.trim();



        if (typeof window.closeModal === 'function') {

            window.closeModal('reportEditorModalOverlay');

        }

        if (typeof window.switchSidebarView === 'function') {

            window.switchSidebarView('boletas');

        }

        if (typeof window.switchBoletasTab === 'function') {

            window.switchBoletasTab('emitir');

        }

        if (clinica) {

            const select = document.getElementById('boletaEmpresaSelect');

            if (select) {

                for (let i = 0; i < select.options.length; i++) {

                    if (select.options[i].text.toUpperCase().includes(clinica.toUpperCase())) {

                        select.selectedIndex = i;

                        select.dispatchEvent(new Event('change'));

                        break;

                    }

                }

            }

        }

        const conceptoInput = document.getElementById('boletaConceptoEstudio');

        if (conceptoInput && codAtencion) {

            conceptoInput.value = `Estudio histopatológico [${codAtencion}] - Paciente: ${paciente || 'S/N'}`;

        }

    };



    if (viewParam === 'boletas') {

        initBoletasModule();

    }



    window.addEventListener('beforeunload', (e) => {

        try {

            const queue = JSON.parse(localStorage.getItem('pendingSyncWrites')) || [];

            if (queue.length > 0) {

                e.preventDefault();

                e.returnValue = 'Tiene cambios pendientes de guardar en Supabase. Si cierra la página ahora, se podrían perder los últimos cambios en otros dispositivos.';

                return e.returnValue;

            }

        } catch(err) {

            console.error(err);

        }

    });



    function initRealtimePollingWatcher() {

        console.log('[Realtime Polling] Descarga de 3MB neutralizada. Usando MultiClinicSyncEngine / BroadcastChannel reactivo en memoria.');

    }

    initRealtimePollingWatcher();



    if (!isVaultMode && typeof syncEngine !== 'undefined' && typeof syncEngine.startRealtimeSubscription === 'function') {
        syncEngine.startRealtimeSubscription((data) => {
            console.log('[Main] Sincronización remota multi-clínica completada:', data);
            if (typeof applyFiltersSafe === 'function') {
                applyFiltersSafe(false);
            }
        });
    }

    if (!isVaultMode && typeof applyFilters === 'function') {
        applyFilters(true);
    }



    console.log("[Core] Sistema Modular V2 En Línea. Velocidad optimizada.");

}



if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', initMainApp);

} else {

    initMainApp();

}


/* KRYPTON_AUTO_MERGE_BACKUP */
(function(){const b=window.REAL_SUPABASE_BACKUP&&window.REAL_SUPABASE_BACKUP.pacientes;if(!Array.isArray(b)||!b.length)return;const targets=[window.REPORTES_DATA,window.PACIENTES_DATA,window.DB_PACIENTES].filter(Array.isArray);targets.forEach(arr=>{const seen=new Set(arr.map(x=>x&&(x.codigo_atencion||x.codigo)));b.forEach(r=>{const k=r&&(r.codigo_atencion||r.codigo);if(k&&!seen.has(k)){arr.push(r);seen.add(k);}});});})();

/* KRYPTON_RENDER_HOOK_423 */
window.__kryptonMergeBackup = function(list){
  const b = window.REAL_SUPABASE_BACKUP && window.REAL_SUPABASE_BACKUP.pacientes;
  if(!Array.isArray(b) || !b.length) return Array.isArray(list) ? list : [];
  const base = Array.isArray(list) ? list : [];
  const seen = new Set(base.map(x => x && (x.codigo_atencion || x.codigo)));
  for(const r of b){
    const k = r && (r.codigo_atencion || r.codigo);
    if(k && !seen.has(k)){ base.unshift(r); seen.add(k); }
  }
  return base;
};
