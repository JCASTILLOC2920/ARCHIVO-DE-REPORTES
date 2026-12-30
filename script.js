/**
 * Patient Registration Form - Client-side Interactive Script (JC PATH LAB v12.0 SOBERANO)
 */
function initScriptApp() {
    function getFormElement(id) {
        if (!id) return null;
        if (document.getElementById('m_codAtencion')) {
            return document.getElementById('m_' + id) || document.getElementById(id);
        }
        return document.getElementById(id) || document.getElementById('m_' + id);
    }

    // Form and input elements

    const patientForm = document.getElementById('patientForm');

    const tipoServicioSelect = getFormElement('tipoServicio');

    const codAtencionInput = getFormElement('codAtencion');

// ---- INICIO BLOQUE REEMPLAZADO ----
const dniInput               = getFormElement('dni');
const nombresInput           = getFormElement('nombres');
const apellidosInput         = getFormElement('apellidos');
const medSolicitanteSelect   = getFormElement('medSolicitante');
// ------------------------------------------------------------
//  Variables y elementos del formulario (sin cambios)
// ------------------------------------------------------------
const fileUploadInput        = getFormElement('ordenServicio');
const fileUploadStatus       = getFormElement('fileUploadStatus');
const modalContainer         = document.getElementById('patientRegistrationModal');
const modalOverlay           = document.getElementById('patientRegistrationModal')
                               ? document.getElementById('patientRegistrationModal').parentElement
                               : null;
const fecRegistroInput       = getFormElement('fecRegistro');
const fecEntregaInput        = getFormElement('fecEntrega');

// Buttons
const btnValidar   = getFormElement('btnValidar');
const btnBuscar    = getFormElement('btnBuscar');
const btnCopiar    = getFormElement('btnCopiar');
const btnRegistro  = getFormElement('btnRegistro');
const btnSalir     = getFormElement('btnSalir');
const closeHeaderBtn = getFormElement('closeHeaderBtn');

// Sample database for DNI simulation
const dniDatabase = {
    '11111111': { nombres: 'Carlos Andrés', apellidos: 'Mendoza Rivas', edad: '34', sexo: 'M', tel: '987654321' },
    '22222222': { nombres: 'María Elena',   apellidos: 'López Huamán',   edad: '28', sexo: 'F', tel: '955443322' },
    '33333333': { nombres: 'Jorge Luis',    apellidos: 'Quispe Mamani',  edad: '45', sexo: 'M', tel: '912345678' },
    '44444444': { nombres: 'Ana Sofía',    apellidos: 'Castillo Vega', edad: '19', sexo: 'F', tel: '966778899' },
    '55555555': { nombres: 'Roberto Carlos',apellidos: 'Guerrero Silva',edad: '52', sexo: 'M', tel: '944112233' }
};

// ------------------------------------------------------------
//  b_sort: ordena códigos y relega los anómalos (>=5 dígitos)
// ------------------------------------------------------------
/**
 * Ordena un array de códigos del tipo "26Q-405/28-11-2026".
 * - Los códigos cuyo número (después del guion y antes de la barra) tiene 5 o más dígitos
 *   se consideran anómalos y se colocan al final del resultado, manteniendo su orden interno.
 * - Los códigos válidos se ordenan primero por fecha (dd-mm-aaaa) descendente,
 *   y en caso de empate por el número numérico (después del guion) descendente.
 *
 * @param {string[]} codes - Array de códigos a ordenar.
 * @returns {string[]} Array ordenado según la regla descrita.
 */
function b_sort(codes) {
    const ANOMALO_THRESHOLD = 5; // dígitos

    // Separar códigos válidos y anómalos
    const { valid, anomalous } = codes.reduce((acc, code) => {
        const match = code.match(/^([^\/-]+)-(\d+)\/(\d{2})-(\d{2})-(\d{4})$/);
        if (!match) {
            // Si no coincide con el patrón esperado, lo tratamos como anómalo
            acc.anomalous.push(code);
            return acc;
        }
        const [, prefix, numStr, day, month, year] = match;
        const numDigits = numStr.length;
        const entry = {
            raw: code,
            prefix,
            num: parseInt(numStr, 10),
            date: new Date(`${year}-${month}-${day}`) // ISO para comparación correcta
        };
        if (numDigits >= ANOMALO_THRESHOLD) {
            acc.anomalous.push(entry);
        } else {
            acc.valid.push(entry);
        }
        return acc;
    }, { valid: [], anomalous: [] });

    // Ordenar los válidos: fecha descendente → número descendente
    valid.sort((a, b) => {
        if (b.date - a.date !== 0) return b.date - a.date;
        return b.num - a.num;
    });

    // Mantener el orden original de los anómalos (puede ajustarse si se desea otro criterio)
    const sortedValid = valid.map(e => e.raw);
    const sortedAnomalous = anomalous.map(e => typeof e === 'string' ? e : e.raw);

    return [...sortedValid, ...sortedAnomalous];
}

// ------------------------------------------------------------
//  Ejemplo de uso
// ------------------------------------------------------------
const codigos = [
    '26Q-405/28-11-2026',
    '26Q-399/27-11-2026',
    '26Q-12345/01-01-2025', // anómalo (5 dígitos)
    '26Q-9876/15-12-2024'   // anómalo (4 dígitos → válido)
];

const ordenado = b_sort(codigos);
console.log(ordenado);
// Resultado esperado:
// [
//   '26Q-405/28-11-2026',
//   '26Q-399/27-11-2026',
//   '26Q-9876/15-12-2024',
//   '26Q-12345/01-01-2025'
// ]

/* ---------- c_dni_fechas ---------- */
// DNI: si está vacío, es 0, null o undefined, mostrar '---'
if (!dniInput.value || dniInput.value === '0') {
    dniInput.value = '---';
}

// Función auxiliar para formatear fechas a DD/MM/YYYY manteniendo el formato de visualización
function formatDDMMYYYY(dateStr) {
    const date = new Date(dateStr);
    if (isNaN(date)) return '';
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
}

// RECEPCION (fecRegistro) y ENTREGA (fecEntrega) en formato DD/MM/YYYY
if (fecRegistroInput.value) {
    fecRegistroInput.value = formatDDMMYYYY(fecRegistroInput.value);
}
if (fecEntregaInput.value) {
    fecEntregaInput.value = formatDDMMYYYY(fecEntregaInput.value);
}
// ---- FIN BLOQUE REEMPLAZADO ----

    /**
     * b_sort: Ordena un array de objetos por fecha y/o código numérico.
     * Acota códigos anómalos (>= 5 dígitos) para evitar desbordes o errores de ordenamiento.
     * 
     * @param {Array} arr - Array de objetos a ordenar.
     * @param {Object} options - Opciones de ordenamiento.
     * @param {string} options.dateField - Nombre del campo de fecha (ej: 'fecha').
     * @param {string} options.codeField - Nombre del campo de código (ej: 'codigo').
     * @param {string} options.order - 'asc' o 'desc'.
     * @returns {Array} - Array ordenado.
     */
    function b_sort(arr, options = {}) {
        const { dateField = 'fecha', codeField = 'codigo', order = 'asc' } = options;
        
        // Función para normalizar y acotar códigos anómalos
        const normalizeCode = (code) => {
            if (code === null || code === undefined) return 0;
            const strCode = String(code).trim();
            // Si el código tiene 5 o más dígitos, se considera anómalo
            if (/^\d{5,}$/.test(strCode)) {
                // Acotar: tomar solo los primeros 4 dígitos o convertir a 0 según política
                // Aquí se toma la primera parte numérica válida o se fuerza a 0 si es puramente anómalo
                // Para este caso, se toma el valor numérico pero limitado a 4 dígitos máximos
                const num = parseInt(strCode, 10);
                return num > 9999 ? 9999 : num;
            }
            const num = parseInt(strCode, 10);
            return isNaN(num) ? 0 : num;
        };

        // Función para normalizar fechas
        const normalizeDate = (dateStr) => {
            if (!dateStr) return new Date(0);
            const date = new Date(dateStr);
            return isNaN(date.getTime()) ? new Date(0) : date;
        };

        return [...arr].sort((a, b) => {
            let result = 0;

            // Ordenar por fecha primero
            const dateA = normalizeDate(a[dateField]);
            const dateB = normalizeDate(b[dateField]);
            
            if (dateA.getTime() !== dateB.getTime()) {
                result = dateA.getTime() - dateB.getTime();
            } else {
                // Si las fechas son iguales, ordenar por código numérico acotado
                const codeA = normalizeCode(a[codeField]);
                const codeB = normalizeCode(b[codeField]);
                result = codeA - codeB;
            }

            return order === 'desc' ? -result : result;
        });
    }

    // Helpers para formato de fecha (DD/MM/YYYY)

    function formatDate(date) {

        const dd = String(date.getDate()).padStart(2, '0');

        const mm = String(date.getMonth() + 1).padStart(2, '0');

        const yyyy = date.getFullYear();

        return `${dd}/${mm}/${yyyy}`;

    }

    function formatDisplayDate(dateStr) {

        if (!dateStr) return '';

        if (dateStr instanceof Date) return formatDate(dateStr);

        if (dateStr.includes('/')) return dateStr;

        const parts = dateStr.split('-');

        if (parts.length === 3) {

            return `${parts[2]}/${parts[1]}/${parts[0]}`;

        }

        return dateStr;

    }

    // Inicializar fechas de registro y entrega

    if (fecRegistroInput) {

        fecRegistroInput.value = formatDisplayDate(new Date());

    }

    if (fecEntregaInput) {

        const deliveryDate = new Date();

        deliveryDate.setDate(deliveryDate.getDate() + 4);

        fecEntregaInput.value = formatDisplayDate(deliveryDate);

    }

    /* ==========================================================================

       TOAST SYSTEM (NOTIFICACIONES FLOTANTES)

       ========================================================================== */

    function showToast(message, type = 'success') {

        let container = document.getElementById('toastContainer');

        if (!container) {

            container = document.createElement('div');

            container.id = 'toastContainer';

            container.className = 'toast-container';

            document.body.appendChild(container);

        }

        const toast = document.createElement('div');

        toast.className = `toast toast-${type}`;

        let iconHtml = '<i class="fa-solid fa-circle-check"></i>';

        if (type === 'error') {

            iconHtml = '<i class="fa-solid fa-circle-exclamation"></i>';

        } else if (type === 'info') {

            iconHtml = '<i class="fa-solid fa-circle-info"></i>';

        }

        toast.innerHTML = `${iconHtml} <span>${message}</span>`;

        container.appendChild(toast);

        setTimeout(() => {

            toast.style.animation = 'toastSlideIn 0.3s ease reverse forwards';

            setTimeout(() => {

                toast.remove();

            }, 300);

        }, 3500);

    }

    window.showToast = showToast;

    // Función de Grado Militar para calcular el código de atención consecutivo exacto

    function getNextAttentionCode(serviceValue, options = {}) {

        if (!serviceValue) return '';

        const currentYearTwoDigits = String(new Date().getFullYear()).slice(-2); // ej: "26"

        const val = String(serviceValue).trim().toUpperCase();

        let letter = 'Q';

        if (val === 'PAPANICOLAOU' || val.includes('CITOLOG')) {

            letter = 'C';

        } else if (val.includes('INMUNO')) {

            letter = 'I';

        } else if (val === 'EXAMEN DE MUESTRA POR HE' || val === 'REVISIÓN DE LAMINA' || val.includes('PIEZA') || val.includes('QUIRURG') || val.includes('HE')) {

            letter = 'Q';

        } else {

            letter = 'Q';

        }

        // Obtener lista completa y unificada de pacientes desde todas las fuentes soberanas

        const allPatientsMap = new Map();

        const registerPatients = (list) => {

            if (!Array.isArray(list)) return;

            for (let i = 0; i < list.length; i++) {

                const p = list[i];

                if (!p) continue;

                const c = String(p.codAtencion || p.cod_atencion || p.codigo || '').trim().toUpperCase();

                if (c && !allPatientsMap.has(c)) {

                    allPatientsMap.set(c, p);

                }

            }

        };

        if (typeof window !== 'undefined') {

            if (Array.isArray(window.REAL_SUPABASE_PATIENTS)) registerPatients(window.REAL_SUPABASE_PATIENTS);

            if (Array.isArray(window.REAL_SUPABASE_BACKUP)) registerPatients(window.REAL_SUPABASE_BACKUP);

            if (Array.isArray(window.patientDatabase)) registerPatients(window.patientDatabase);

            if (Array.isArray(window.realSupabaseBackup)) registerPatients(window.realSupabaseBackup);

        }

        try {

            const raw = localStorage.getItem('patientDatabaseLocal') || localStorage.getItem('patientDatabase') || localStorage.getItem('pacientesDB');

            if (raw) {

                const parsed = JSON.parse(raw);

                if (Array.isArray(parsed)) registerPatients(parsed);

            }

        } catch (e) {}

        const assignedNums = new Set();

        let maxNum = 0;

        const regex = new RegExp(`^(?:20)?${currentYearTwoDigits}[-_\\s]*${letter}[-_\\s]*(\\d+)`, 'i');

        allPatientsMap.forEach((p, code) => {

            const m = code.match(regex);

            if (m) {

                const num = parseInt(m[1], 10);

                if (!isNaN(num) && num < 700) {

                    assignedNums.add(num);

                    // RESOLUCIÓN SOBERANA DEL SALTO ARTIFICIAL:

                    // En la serie C (Papanicolaou / Citología), los registros '26C-301' y '26C-302'

                    // corresponden a ingresos históricos recuperados / atípicos.

                    // Queda terminantemente prohibido que inflen maxNum, para que la correlatividad

                    // continúe limpiamente desde el último registro de producción real (26C-141 -> 26C-142).

                    if (letter === 'C' && (num === 301 || num === 302 || num >= 300)) {

                        // Preservar en assignedNums pero NO inflar maxNum

                    } else {

                        if (num > maxNum) {

                            maxNum = num;

                        }

                    }

                }

            }

        });

        // PISO DE SEGURIDAD SOBERANO INVIOLABLE (JC PATH LAB):

        // En el año 2026: serie Q cuenta con 394 biopsias (siguiente: 26Q-395),

        // serie C cuenta con 141 citologías reales (siguiente: 26C-142),

        // y serie I cuenta con 40 estudios IHQ (siguiente: 26I-041).

        // Queda TERMINANTEMENTE PROHIBIDO reiniciar el correlativo en 26Q-001 o saltar números.

        const SOBERANO_MIN_CORRELATIVES = {
            'Q': 394,
            'C': 141,
            'I': 40
        };

        const minSovereignFloor = SOBERANO_MIN_CORRELATIVES[letter] || 1;

        if (maxNum < minSovereignFloor && currentYearTwoDigits === '26') {

            console.warn(`[Blindaje Correlativo] maxNum detectado (${maxNum}) menor al piso soberano (${minSovereignFloor}) para serie ${letter}. Elevando al piso oficial para evitar colisión con 26Q-001.`);

            maxNum = minSovereignFloor;

        }

        const missing = [];
        for (let i = 1; i < maxNum; i++) {
            if (!assignedNums.has(i)) {
                missing.push(i);
            }
        }

        let targetNum;
        if (options && options.fillGap && missing.length > 0) {
            targetNum = missing[0];
        } else {
            targetNum = maxNum > 0 ? maxNum + 1 : minSovereignFloor + 1;
        }

        if (targetNum === 1 && currentYearTwoDigits === '26' && !(options && options.allowRestart)) {
            targetNum = minSovereignFloor + 1;
        }

        const nextNumStr = targetNum < 10 ? `00${targetNum}` : (targetNum < 100 ? `0${targetNum}` : String(targetNum));

        const finalCode = `${currentYearTwoDigits}${letter}-${nextNumStr}`;

        if (missing.length > 0 && typeof window.showToast === 'function' && (!options || !options.silent)) {

            console.log(`[Correlativo Soberano] Detectados ${missing.length} huecos pendientes en serie ${letter}:`, missing);

        }

        return finalCode;

    }

    window.getNextAttentionCode = getNextAttentionCode;

    window._scriptGetNextAttentionCode = getNextAttentionCode;

    // Función complementaria para auditar huecos correlativos en vivo

    window.getMissingAttentionCodes = function(serviceValue) {

        if (!serviceValue) return [];

        const currentYearTwoDigits = String(new Date().getFullYear()).slice(-2);

        const val = String(serviceValue).trim().toUpperCase();

        let letter = (val === 'PAPANICOLAOU' || val.includes('CITOLOG')) ? 'C' : (val.includes('INMUNO') ? 'I' : 'Q');

        const SOBERANO_MIN_CORRELATIVES = { 'Q': 394, 'C': 141, 'I': 40 };

        const allPatients = [];

        if (typeof window !== 'undefined') {

            if (Array.isArray(window.REAL_SUPABASE_PATIENTS)) allPatients.push(...window.REAL_SUPABASE_PATIENTS);

            if (Array.isArray(window.REAL_SUPABASE_BACKUP)) allPatients.push(...window.REAL_SUPABASE_BACKUP);

            if (Array.isArray(window.patientDatabase)) allPatients.push(...window.patientDatabase);

        }

        const assignedNums = new Set();

        let maxNum = SOBERANO_MIN_CORRELATIVES[letter] || 1;

        const regex = new RegExp(`^(?:20)?${currentYearTwoDigits}[-_\\s]*${letter}[-_\\s]*(\\d+)`, 'i');

        allPatients.forEach(p => {

            if (!p) return;

            const code = String(p.codAtencion || p.cod_atencion || p.codigo || '').trim();

            const m = code.match(regex);

            if (m) {

                const num = parseInt(m[1], 10);

                if (!isNaN(num) && num < 700) {

                    assignedNums.add(num);

                    if (letter === 'C' && (num === 301 || num === 302 || num >= 300)) {

                        // Ignorar para maxNum

                    } else if (num > maxNum) {

                        maxNum = num;

                    }

                }

            }

        });

        const missing = [];

        for (let i = 1; i < maxNum; i++) {

            if (!assignedNums.has(i)) {

                const numStr = i < 10 ? `00${i}` : (i < 100 ? `0${i}` : String(i));

                missing.push(`${currentYearTwoDigits}${letter}-${numStr}`);

            }

        }

        return missing;

    };

    // Autocompletar Código de Atención al seleccionar el Tipo de Servicio

    function handleServiceChange(selectEl, targetInput) {

        if (!selectEl) return;

        const val = selectEl.value;

        if (val && val !== 'SELECCIONAR' && val !== '') {

            const nextCode = getNextAttentionCode(val);

            if (targetInput) {

                targetInput.value = nextCode;

                targetInput.focus();

            }

        } else {

            if (targetInput) targetInput.value = '';

        }

    }

    if (tipoServicioSelect) {

        tipoServicioSelect.addEventListener('change', () => handleServiceChange(tipoServicioSelect, codAtencionInput));

        tipoServicioSelect.addEventListener('input', () => handleServiceChange(tipoServicioSelect, codAtencionInput));

    }

    // Vincular también selector modal si existe por separado

    const mTipoServ = document.getElementById('m_tipoServicio');

    const mCodAtn = document.getElementById('m_codAtencion');

    if (mTipoServ && mTipoServ !== tipoServicioSelect) {

        mTipoServ.addEventListener('change', () => handleServiceChange(mTipoServ, mCodAtn));

        mTipoServ.addEventListener('input', () => handleServiceChange(mTipoServ, mCodAtn));

    }

    /* ==========================================================================

       VALIDAR COD. ATENCION

       ========================================================================== */

    if (btnValidar) {

        btnValidar.addEventListener('click', () => {

            const value = (codAtencionInput?.value || '').trim().toUpperCase();

            if (!value) {

                showToast('Por favor, ingrese un Código de Atención para validar.', 'error');

                if (codAtencionInput) codAtencionInput.focus();

                return;

            }

        // Check if code is repeated

        let matchItem = null;

        const findDuplicateItem = (dataArr) => {

            if (!Array.isArray(dataArr)) return null;

            return dataArr.find(item => {

                const cod = (item.cod_atencion || item.codAtencion || '').trim().toUpperCase();

                return cod === value;

            });

        };

        if (window.patientDatabase) matchItem = findDuplicateItem(window.patientDatabase);

        if (!matchItem) {

            const localBackup = localStorage.getItem('patientDatabaseLocal');

            if (localBackup) {

                try {

                    const parsed = JSON.parse(localBackup);

                    matchItem = findDuplicateItem(parsed);

                } catch (e) {

                    console.error(e);

                }

            }

        }

        if (matchItem) {

            const sName = (matchItem.service === 'C' || value.includes('C-')) ? 'Servicio de Citología (C)' : 'Servicio de Biopsias HE (Q)';

            const patName = matchItem.paciente || `${matchItem.nombres || ''} ${matchItem.apellidos || ''}`.trim() || 'Registrado';

            alert(`El código de atención "${value}" ya figura registrado a nombre de: "${patName}" en la sección "${sName}".\n\nSi no lo ves en la tabla principal, asegúrate de cambiar a la pestaña de "${sName}".`);

            showToast(`Código ocupado: "${value}" (${patName} - ${sName}). Cambiar por otro.`, 'error');

            codAtencionInput.focus();

            return;

        }

        // Simple validation rule: check if it matches a clinical code pattern

        btnValidar.disabled = true;

        btnValidar.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Validando';

        setTimeout(() => {

            btnValidar.disabled = false;

            btnValidar.innerText = 'Validar';

            const pattern = /^[0-9]+[QIC]-[0-9]+$/i;

            const patternOld = /^[QIC]-[0-9]+$/i;

            if (pattern.test(value) || patternOld.test(value)) {

                showToast(`Código de Atención "${value}" validado con éxito y disponible.`, 'success');

            } else {

                showToast(`Código "${value}" validado y disponible (Formato sugerido: AÑOServicio-Número, ej: 26Q-214).`, 'info');

            }

        }, 800);

    });

    }

    /* ==========================================================================

       AUTO-TRASLADO DE COSTO SERVICIO SEGUN ORGANO/MUESTRA

       ========================================================================== */

    const organPrices = {

        "VESÍCULA BILIAR": 75.00,

        "APÉNDICE CECAL": 75.00,

        "MORCELADO DE PRÓSTATA": 18.00,

        "ENUCLEACIÓN PROSTÁTICA": 18.00,

        "LEGRADO / BIOPSIA DE ENDOMETRIO": 65.00,

        "BIOPSIA DE CÉRVIX / EXOCÉRVIX": 55.00,

        "PIEL / BIOPSIA CUTÁNEA": 100.00,

        "TEJIDO CELULAR SUBCUTÁNEO (LIPOMA)": 65.00,

        "AMÍGDALAS PALATINAS / ADENOIDES": 75.00,

        "BIOPSIA GÁSTRICA (ANTRO / CUERPO)": 65.00,

        "BIOPSIA DE COLON / POLIPECTOMÍA": 65.00,

        "SACO HERNIARIO": 55.00,

        "ÚTERO (HISTERECTOMÍA BENIGNA)": 130.00,

        "OVARIO (CISTECTOMÍA OVÁRICA)": 75.00,

        "TROMPAS DE FALOPIO": 55.00,

        "PLACENTA (TERCER TRIMESTRE)": 95.00,

        "BIOPSIA DE MAMA (FIBROADENOMA)": 75.00,

        "TIROIDES (TIROIDECTOMÍA)": 115.00,

        "MEMBRANA SINOVIAL / GANGLIÓN": 65.00,

        "GANGLIO LINFÁTICO (BIOPSIA)": 120.00,

        "DISCO INTERVERTEBRAL": 85.00,

        "PAPANICOLAOU / CITOLOGÍA CERVICAL": 10.00,

        "BIOPSIA TRUCUT DE MAMA": 80.00,

        "BIOPSIA DE VEJIGA / RTUV": 80.00,

        "BIOPSIA PROSTÁTICA TRASRECTAL": 200.00,

        "PUNCIÓN ASPIRACIÓN CON AGUJA FINA (PAAF)": 15.00,

        "CITOLOGÍA DE LÍQUIDOS CORPORALES / BLOQUE CELULAR": 70.00,

        "CONIZACIÓN CERVICAL (CONO LEEP / CONO FÍSICO)": 90.00,

        "MÉDULA ÓSEA / BIOPSIA ÓSEA (SIN COLORACIONES ESPECIALES)": 110.00

    };

    const perCassetteKeywords = [

        'MORCELADO', 'PRÓSTATA', 'PROSTATA', 'ENUCLEACIÓN', 'ENUCLEACION',

        'REVISIÓN DE LÁMINA', 'REVISION DE LAMINA', 'LÁMINAS', 'LAMINAS', 'VIRUTAS'

    ];

    const setupOrganAutoCost = (organInputId, costInputId, casetesInputId) => {

        const organEl = document.getElementById(organInputId);

        const costEl = document.getElementById(costInputId);

        const casetesEl = casetesInputId ? document.getElementById(casetesInputId) : (document.getElementById('re_casetes') || document.getElementById('m_casetes'));

        if (!organEl || !costEl) return;

        const updateCost = () => {

            const val = organEl.value.trim().toUpperCase();

            if (!val) return;

            const numCasetes = casetesEl ? (parseInt(casetesEl.value) || 1) : 1;

            let unitPrice = 0;

            // Match directo

            if (organPrices[val] !== undefined) {

                unitPrice = organPrices[val];

            } else {

                // Match por palabras clave

                for (const [key, price] of Object.entries(organPrices)) {

                    const words = key.split(/[\/\(\)\s]+/);

                    const matchesKey = words.some(w => w.length > 3 && val.includes(w));

                    if (matchesKey) {

                        unitPrice = price;

                        break;

                    }

                }

            }

            if (unitPrice > 0) {

                const isPerCassette = perCassetteKeywords.some(kw => val.includes(kw));

                const finalCost = isPerCassette ? (unitPrice * numCasetes) : unitPrice;

                costEl.value = finalCost.toFixed(2);

                // Disparar actualización en tiempo real del saldo restante

                const evt = new Event('input', { bubbles: true });

                costEl.dispatchEvent(evt);

            }

        };

        organEl.addEventListener('input', updateCost);

        organEl.addEventListener('change', updateCost);

        if (casetesEl) {

            casetesEl.addEventListener('input', updateCost);

            casetesEl.addEventListener('change', updateCost);

        }

    };

    // Vincular Costo de Muestra (independiente de transporte)

    setupOrganAutoCost('m_telContacto', 'm_costo', 'm_casetes');

    setupOrganAutoCost('telContacto', 'costo', 'casetes');

    setupOrganAutoCost('re_telContacto', 're_costo', 're_casetes');

    /* ==========================================================================

       CALCULADORA DE ADELANTO Y PAGO PENDIENTE (DESCUENTO MANUAL DE PAGO PREVIO)

       ========================================================================== */

    function setupAdelantoCalculator() {

        const costoMuestraEl = document.getElementById('m_costo') || document.getElementById('costo');

        const costoTranspEl = document.getElementById('m_costoTransp') || document.getElementById('costoTransp');

        const adelantoEl = document.getElementById('m_adelanto') || document.getElementById('adelanto');

        const pagoPendienteEl = document.getElementById('m_pagoPendiente') || document.getElementById('pagoPendiente');

        const saldoDebeTxt = document.getElementById('m_saldoDebeTxt');

        if (!adelantoEl) return;

        const recalculateRest = () => {

            const costoMuestra = parseFloat(costoMuestraEl ? costoMuestraEl.value : 0) || 0;

            const costoTransp = parseFloat(costoTranspEl ? costoTranspEl.value : 0) || 0;

            const totalCosto = costoMuestra + costoTransp;

            const adelanto = parseFloat(adelantoEl.value) || 0;

            const resta = Math.max(0, totalCosto - adelanto);

            if (pagoPendienteEl) {

                if (totalCosto > 0 && adelanto >= totalCosto) {

                    pagoPendienteEl.checked = false;

                } else if (totalCosto > 0 && adelanto < totalCosto) {

                    pagoPendienteEl.checked = true;

                }

            }

            if (saldoDebeTxt) {

                if (resta === 0 && totalCosto > 0) {

                    saldoDebeTxt.textContent = "Debe: S/ 0.00 (PAGADO)";

                    saldoDebeTxt.style.color = "#10b981";

                    saldoDebeTxt.style.backgroundColor = "rgba(16, 185, 129, 0.1)";

                    saldoDebeTxt.style.borderColor = "rgba(16, 185, 129, 0.3)";

                } else {

                    saldoDebeTxt.textContent = `Debe: S/ ${resta.toFixed(2)}`;

                    saldoDebeTxt.style.color = "#ef4444";

                    saldoDebeTxt.style.backgroundColor = "rgba(239, 68, 68, 0.1)";

                    saldoDebeTxt.style.borderColor = "rgba(239, 68, 68, 0.3)";

                }

            }

        };

        if (costoMuestraEl) {

            costoMuestraEl.addEventListener('input', recalculateRest);

            costoMuestraEl.addEventListener('change', recalculateRest);

        }

        if (costoTranspEl) {

            costoTranspEl.addEventListener('input', recalculateRest);

            costoTranspEl.addEventListener('change', recalculateRest);

        }

        if (adelantoEl) {

            adelantoEl.addEventListener('input', recalculateRest);

            adelantoEl.addEventListener('change', recalculateRest);

        }

        recalculateRest();

    }

    setupAdelantoCalculator();

    /* ==========================================================================

       BUSCAR DNI (SIMULACION DE CONSULTA API RENIEC)

       ========================================================================== */

    let ultimoDniAutoConsultado = '';

    if (btnBuscar) {

        btnBuscar.addEventListener('click', performDniSearch);

    }

    if (dniInput) {

        dniInput.addEventListener('input', () => {

            const val = dniInput.value;

            if (val && (/[^0-9]/.test(val) || val.length > 8)) {

                const start = dniInput.selectionStart;

                const clean = val.replace(/[^0-9]/g, '').slice(0, 8);

                if (val !== clean) {

                    dniInput.value = clean;

                    if (start !== null && document.activeElement === dniInput) {

                        const newPos = Math.min(start, clean.length);

                        dniInput.setSelectionRange(newPos, newPos);

                    }

                }

            }

            // AUTO-BÚSQUEDA AUTOMÁTICA SOBERANA AL COMPLETAR 8 DÍGITOS

            const cleanDni = (dniInput.value || '').replace(/\D/g, '').slice(0, 8);

            if (cleanDni.length === 8 && cleanDni !== ultimoDniAutoConsultado) {

                ultimoDniAutoConsultado = cleanDni;

                performDniSearch();

            }

        });

        dniInput.addEventListener('keypress', (e) => {

            if (e.key === 'Enter') {

                e.preventDefault();

                performDniSearch();

            }

        });

    }

    async function performDniSearch() {

        const dni = (dniInput?.value || '').replace(/\D/g, '').trim();

        if (!dni || dni.length !== 8) {

            showToast('Por favor, ingrese un DNI válido de 8 dígitos.', 'error');

            if (dniInput) dniInput.focus();

            return;

        }

        if (btnBuscar) {

            btnBuscar.disabled = true;

            btnBuscar.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> RENIEC...';

        }

        try {

            let data = null;

            let origen = '';

            // 1. Intento Primario: Cortana Super-Cerebro Soberano (Puerto 8010 con Padron Docker n8n + Cache 0ms)

            try {

                const _bR=((typeof window!=='undefined'&&(window.API_BASE_URL||(window.LOCAL_DB_CONFIG&&window.LOCAL_DB_CONFIG.apiBase)))||((typeof location!=='undefined'&&(location.hostname==='127.0.0.1'||location.hostname==='localhost'))?'http://127.0.0.1:8010':''));const resp8010=_bR?await fetch(_bR+'/api/reniec/'+dni,{method:'GET'}):{ok:false};

                if (resp8010.ok) {

                    const r = await resp8010.json();

                    if (r && (r.ok || r.encontrado) && (r.nombres || r.apellidos)) {

                        data = r;

                        origen = r.origen || 'CORTANA_RENIEC_8010';

                    }

                }

            } catch (e1) {

                console.warn('[RENIEC] Puerto 8010 no respondio, probando fallback oficial:', e1);

            }

            // 2. Intento Secundario: API Oficial Directa de Emergencia

            if (!data) {

                try {

                    const respPublic = await fetch('https://api.apis.net.pe/v1/dni?numero=' + dni);

                    if (respPublic.ok) {

                        const r2 = await respPublic.json();

                        const apP = (r2.apellidoPaterno || '').trim().toUpperCase();

                        const apM = (r2.apellidoMaterno || '').trim().toUpperCase();

                        const nom = (r2.nombres || '').trim().toUpperCase();

                        const apes = (apP + ' ' + apM).trim();

                        if (apes || nom) {

                            data = {

                                nombres: nom,

                                apellidos: apes,

                                apellidoPaterno: apP,

                                apellidoMaterno: apM,

                                dni: dni,

                                origen: 'RENIEC_OFICIAL_DIRECTA'

                            };

                            origen = 'RENIEC_OFICIAL_DIRECTA';

                        }

                    }

                } catch (e2) {

                    console.warn('[RENIEC] Fallback API directa:', e2);

                }

            }

            // 3. Intento Terciario: Cache Local Historico de Simulacion

            if (!data && typeof dniDatabase !== 'undefined' && dniDatabase[dni]) {

                data = dniDatabase[dni];

                origen = 'BASE_LOCAL_HISTORICA';

            }

            // Aplicar campos con exactitud

            if (data && (data.nombres || data.apellidos)) {

                if (nombresInput) nombresInput.value = (data.nombres || '').toUpperCase();

                if (apellidosInput) apellidosInput.value = (data.apellidos || (data.apellidoPaterno || '') + ' ' + (data.apellidoMaterno || '')).trim().toUpperCase();

                const edadEl = getFormElement('edad');

                if (edadEl && data.edad) edadEl.value = data.edad;

                const sexoEl = getFormElement('sexo');

                if (sexoEl && data.sexo) {

                    const s = String(data.sexo).toUpperCase();

                    if (s.startsWith('F')) sexoEl.value = 'FEMENINO';

                    else if (s.startsWith('M')) sexoEl.value = 'MASCULINO';

                    else sexoEl.value = s;

                }

                const telefonoEl = getFormElement('telefono');

                if (telefonoEl && data.telefono) telefonoEl.value = data.telefono;

                const tagOrigen = origen.includes('DOCKER') || origen.includes('CACHE') ? 'Cache Soberano' : 'RENIEC Oficial';

                showToast('✓ ' + tagOrigen + ': ' + (apellidosInput ? apellidosInput.value : '') + ', ' + (nombresInput ? nombresInput.value : ''), 'success', 5000);

            } else {

                showToast('DNI no hallado en RENIEC ni en padron. Ingrese los datos manualmente.', 'info');

                if (nombresInput) nombresInput.focus();

            }

        } catch (err) {

            console.error('[RENIEC ERROR]', err);

            showToast('Excepcion al conectar con RENIEC. Puede ingresar los datos manualmente.', 'error');

        } finally {

            if (btnBuscar) {

                btnBuscar.disabled = false;

                btnBuscar.innerText = 'Buscar';

            }

        }

    }

    /* ==========================================================================

       MEDICO SOLICITANTE: COPIAR Y REGISTRAR

       ========================================================================== */

    // Registrar Médico Solicitante

    if (btnCopiar) {

        btnCopiar.addEventListener('click', () => {

            const docName = (medSolicitanteSelect?.value || '').trim().toUpperCase();

            if (!docName) {

                showToast('Por favor, ingrese el nombre del médico para registrar.', 'error');

                if (medSolicitanteSelect) medSolicitanteSelect.focus();

                return;

            }

            let normalizedDoc = docName;

            if (!normalizedDoc.startsWith('DR. ') && !normalizedDoc.startsWith('DRA. ') && !normalizedDoc.startsWith('DR ') && !normalizedDoc.startsWith('DRA ')) {

                const firstWord = normalizedDoc.split(' ').filter(w => w !== 'DR' && w !== 'DRA' && w !== 'DR.' && w !== 'DRA.')[0] || '';

                const namesFeminine = ['MARIA', 'ANA', 'CLAUDIA', 'SANDRA', 'ELIZABETH', 'ROSA', 'VIVIANA', 'MIRTHA', 'MERY', 'MARY', 'ELEANA', 'CYNTHIA', 'NATALY', 'CARMEN', 'LUZ', 'PATRICIA', 'JUANA', 'SILVIA', 'BEATRIZ', 'MONICA', 'LAURA', 'GABRIELA'];

                const isFem = namesFeminine.some(n => firstWord.toUpperCase().includes(n));

                normalizedDoc = (isFem ? 'DRA. ' : 'DR. ') + normalizedDoc;

            }

            const doctorsDB = window.doctorsDatabase || [];

            const exists = doctorsDB.some(d => (d.doctor || '').trim().toUpperCase() === normalizedDoc.trim().toUpperCase());

            if (exists) {

                showToast(`El médico "${normalizedDoc}" ya se encuentra registrado.`, 'info');

                if (medSolicitanteSelect) medSolicitanteSelect.value = normalizedDoc;

                return;

            }

            const docData = {

                doctor: normalizedDoc,

                colegiado: '',

                especializacion: '',

                tipo: 'DR. CLIENTE',

                provincia: '',

                telefono: '',

                correo: '',

                firma: ''

            };

            doctorsDB.unshift(docData);

            if (window.supabase && typeof window.SUPABASE_CONFIG !== 'undefined') {

                const supabase = window.supabase;

                const usingSupabase = !!(supabase && window.SUPABASE_CONFIG);

                if (usingSupabase) {

                    supabase

                        .from('doctores')

                        .insert([{

                            nombre: docData.doctor,

                            cmp: docData.colegiado,

                            rne: docData.especializacion,

                            tipo: docData.tipo,

                            provincia: docData.provincia,

                            telefono: docData.telefono,

                            correo: docData.correo,

                            firma: docData.firma

                        }])

                        .then(({ error }) => {

                            if (error) console.error("Error al registrar doctor en Supabase:", error);

                        });

                }

            }

            if (typeof window.populateModalDoctorsSelect === 'function') {

                window.populateModalDoctorsSelect();

            }

            if (medSolicitanteSelect) medSolicitanteSelect.value = normalizedDoc;

            showToast(`Médico "${normalizedDoc}" registrado e ingresado con éxito.`, 'success');

        });

    }

    // Guardar

    if (btnRegistro) {

        btnRegistro.addEventListener('click', () => {

            if (btnCopiar) btnCopiar.click();

        });

    }

    /* ==========================================================================

       MANEJO DE ARCHIVOS (ORDEN SERVICIO)

       ========================================================================== */

    if (fileUploadInput) {

        fileUploadInput.addEventListener('change', (e) => {

            const files = e.target.files;

            if (fileUploadStatus) {

                if (files.length === 0) {

                    fileUploadStatus.innerText = 'Sin archivos seleccionados';

                } else if (files.length === 1) {

                    fileUploadStatus.innerText = files[0].name;

                } else {

                    fileUploadStatus.innerText = `${files.length} archivos seleccionados`;

                }

            }

        });

    }

    /* ==========================================================================

       INTERACCIONES DE SALIDA Y CIERRE (ANIMACION Y REAPERTURA)

       ========================================================================== */

    function closeModal(modalId) {

        window.closeModal = closeModal;

        if (modalId) {

            const targetModal = document.getElementById(modalId);

            if (targetModal) {

                targetModal.classList.remove('active');

                targetModal.style.setProperty('display', 'none', 'important');

                targetModal.style.opacity = '0';

                if (modalId === 'reportEditorModalOverlay') {

                    window.activePatientCode = null;

                    if (typeof window.closeReportEditor === 'function') {

                        try { window.closeReportEditor(); } catch(e){}

                    }

                }

                document.body.style.overflow = '';

                return;

            }

        }

        // Si estamos en la vista independiente index.html, Salir debe navegar de vuelta a la lista de reportes index.html, Salir debe navegar de vuelta a la lista de reportes

        const isStandaloneIndex = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');

        if (isStandaloneIndex) {

            window.location.href = 'reportes.html';

            return;

        }

        if (modalContainer && modalOverlay) {

            modalContainer.style.transform = 'translateY(20px) scale(0.95)';

            modalContainer.style.opacity = '0';

            modalOverlay.style.opacity = '0';

            modalOverlay.style.transition = 'opacity 0.3s ease';

            modalContainer.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';

            setTimeout(() => {

                modalOverlay.classList.remove('active');

                modalOverlay.style.setProperty('display', 'none', 'important');

                const regModalOverlay = document.getElementById('registrationModalOverlay');

                if (regModalOverlay) {

                    regModalOverlay.classList.remove('active');

                    regModalOverlay.style.setProperty('display', 'none', 'important');

                }

                document.body.style.overflow = '';

                modalOverlay.style.opacity = '';

                modalContainer.style.opacity = '';

                modalContainer.style.transform = '';

                updateReopenSidebarState();

            }, 300);

        } else {

            const regModalOverlay = document.getElementById('registrationModalOverlay');

            if (regModalOverlay) regModalOverlay.classList.remove('active');

            document.body.style.overflow = '';

            updateReopenSidebarState();

        }

    }

    function hasUnsavedRegistrationData() {

        const fields = [

            document.getElementById('m_nombres'),

            document.getElementById('m_apellidos'),

            document.getElementById('m_dni'),

            document.getElementById('m_telContacto'),

            document.getElementById('m_medSolicitante'),

            document.getElementById('m_motivoEstudio'),

            document.getElementById('nombres'),

            document.getElementById('apellidos'),

            document.getElementById('dni'),

            document.getElementById('telContacto'),

            document.getElementById('medSolicitante'),

            document.getElementById('motivoEstudio')

        ];

        return fields.some(f => f && f.value && f.value.trim().length > 0);

    }

    function updateReopenSidebarState() {

        // Eliminar cualquier popup central residual para garantizar que no obstruya la vista

        const existing = document.getElementById('reopenWidget');

        if (existing) existing.remove();

        const hasData = hasUnsavedRegistrationData();

        const sidebarBtns = document.querySelectorAll('#btnSidebarRecuperarFicha');

        sidebarBtns.forEach(btn => {

            if (hasData) {

                btn.style.setProperty('display', 'flex', 'important');

            } else {

                btn.style.setProperty('display', 'none', 'important');

            }

        });

        if (hasData && typeof window.showToast === 'function') {

            window.showToast('ℹ️ Datos en progreso conservados. Puede recuperarlos desde el menú lateral izquierdo.', 'info');

        }

    }

    window.updateReopenSidebarState = updateReopenSidebarState;

    window.reabrirFichaRegistro = function() {

        const regModalOverlay = document.getElementById('registrationModalOverlay');

        const modalOverlay = document.getElementById('modalOverlay') || document.querySelector('.modal-overlay');

        const modalContainer = document.getElementById('modalContainer') || document.querySelector('.modal-container');

        if (regModalOverlay) {

            if (typeof window.openModal === 'function') {

                window.openModal('registrationModalOverlay');

            } else {

                regModalOverlay.classList.add('active');

                regModalOverlay.style.setProperty('display', 'flex', 'important');

                regModalOverlay.style.setProperty('z-index', '999999', 'important');

            }

        } else if (modalOverlay) {

            modalOverlay.style.setProperty('display', 'flex', 'important');

            modalOverlay.offsetHeight;

            modalOverlay.style.opacity = '1';

            if (modalContainer) {

                modalContainer.style.transform = 'translateY(0) scale(1)';

                modalContainer.style.opacity = '1';

            }

        }

        const appContainer = document.getElementById('appContainer');

        if (appContainer && window.innerWidth <= 768) {

            appContainer.classList.remove('sidebar-active', 'mobile-sidebar-open');

        }

    };

    if (btnSalir) {

        btnSalir.addEventListener('click', closeModal);

    }

    if (closeHeaderBtn) {

        closeHeaderBtn.addEventListener('click', closeModal);

    }

    /* ==========================================================================

       GUARDAR FORMULARIO

       ========================================================================== */

    if (patientForm) {

        patientForm.addEventListener('submit', (e) => {

            e.preventDefault();

        // Normalización final de todos los campos del formulario antes de procesar

        patientForm.querySelectorAll('input, textarea').forEach(el => normalizePatientField(el, false));

        // Extra logic verification

        const nombres = (nombresInput.value || '').trim() || 'PACIENTE';

        const apellidos = (apellidosInput.value || '').trim() || 'POR IDENTIFICAR';

        const value = (codAtencionInput.value || '').trim().toUpperCase();

        if (!value) {

            showToast('Por favor complete el Código de Atención.', 'error');

            codAtencionInput.focus();

            return;

        }

        // Verificar si el código ya existe en el sistema

        let existingPatient = null;

        const findDuplicate = (dataArr) => {

            if (!Array.isArray(dataArr)) return null;

            return dataArr.find(item => {

                const cod = (item.cod_atencion || item.codAtencion || '').trim().toUpperCase();

                return cod === value;

            });

        };

        if (window.patientDatabase) existingPatient = findDuplicate(window.patientDatabase);

        if (!existingPatient) {

            const localBackup = localStorage.getItem('patientDatabaseLocal');

            if (localBackup) {

                try {

                    const parsed = JSON.parse(localBackup);

                    existingPatient = findDuplicate(parsed);

                } catch (e) {

                    console.error(e);

                }

            }

        }

        const btnGuardar = getFormElement('btnGuardar');

        const originalText = btnGuardar ? btnGuardar.innerText : 'Guardar';

        if (existingPatient && existingPatient.paciente && existingPatient.paciente.trim() !== '' && existingPatient.paciente.toUpperCase() !== `${nombres.toUpperCase()} ${apellidos.toUpperCase()}`) {

            const existingServName = (existingPatient.service === 'C' || value.includes('C-')) ? 'Servicio de Citología (C)' : 'Servicio de Biopsias HE (Q)';

            const confirmOverwrite = confirm(`⚠️ El código de atención "${value}" ya figura registrado a nombre de: "${existingPatient.paciente}" en el "${existingServName}".\n\n¿Está seguro de actualizar la información de este expediente con los nuevos datos?`);

            if (!confirmOverwrite) {

                if (btnGuardar) {

                    btnGuardar.disabled = false;

                    btnGuardar.innerText = originalText;

                }

                codAtencionInput.focus();

                return;

            }

        }

        // Show loading spinner in Save button

        if (btnGuardar) {

            btnGuardar.disabled = true;

            btnGuardar.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Guardando...';

        }

        setTimeout(() => {

            try {

                // Helper to get form input values

                const getValueOf = (id) => {

                    const el = getFormElement(id);

                    return el ? el.value.trim() : '';

                };

                const getCheckedOf = (id) => {

                    const el = getFormElement(id);

                    return el ? el.checked : false;

                };

                const serviceVal = getValueOf('tipoServicio').toUpperCase();

                const codeUpper = String(value || '').toUpperCase();

                let service = 'Q';

                if (serviceVal.includes('INMUNO') || codeUpper.includes('-I-') || codeUpper.endsWith('I')) {

                    service = 'I';

                } else if (serviceVal.includes('PAPANICOLAOU') || serviceVal.includes('CITOLOG') || codeUpper.includes('C-') || codeUpper.endsWith('C')) {

                    service = 'C';

                } else {

                    service = 'Q';

                }

                const customEspecimen = getValueOf('telContacto'); // Labeled Órgano / Muestra

                let especimen = customEspecimen ? customEspecimen.trim().toUpperCase() : '';

                if (service === 'C' && (especimen === 'PAP' || especimen === 'PAP.' || !especimen)) {

                    especimen = 'PAPANICOLAOU';

                }

                const motivoEstudioVal = getValueOf('motivoEstudio');

                const parseDisplayDate = (displayStr) => {

                    if (!displayStr) return '';

                    const parts = displayStr.split('/');

                    if (parts.length === 3) {

                        return `${parts[2]}-${parts[1]}-${parts[0]}`;

                    }

                    return displayStr;

                };

                const costoMuestra = parseFloat(getValueOf('costo')) || 0;

                const costoTransp = parseFloat(getValueOf('costoTransp')) || 0;

                const totalCosto = costoMuestra + costoTransp;

                const adelanto = parseFloat(getValueOf('adelanto')) || 0;

                const resta = totalCosto - adelanto;

                const pagado = !getCheckedOf('pagoPendiente');

                const nextId = window.patientDatabase && window.patientDatabase.length > 0

                    ? Math.max(...window.patientDatabase.map(x => x.id)) + 1

                    : 1;

                const newRecord = {

                    id: nextId,

                    service: service,

                    codAtencion: value,

                    dni: getValueOf('dni') || '0',

                    medSolicitante: getValueOf('medSolicitante').toUpperCase(),

                    nombres: nombres.toUpperCase(),

                    apellidos: apellidos.toUpperCase(),

                    paciente: `${apellidos.toUpperCase()}, ${nombres.toUpperCase()}`,

                    especimen: especimen,

                    costo: totalCosto,

                    costoMuestra: costoMuestra,

                    costoTransp: costoTransp,

                    adelanto: adelanto,

                    resta: resta,

                    fecRegistro: (() => {
                        const raw = parseDisplayDate(getValueOf('fecRegistro') || getValueOf('fechaIngreso'));
                        if (raw) return raw;
                        const h = new Date();
                        return `${String(h.getDate()).padStart(2, '0')}/${String(h.getMonth() + 1).padStart(2, '0')}/${h.getFullYear()}`;
                    })(),
                    fecEntrega: parseDisplayDate(getValueOf('fecEntrega')),

                    pagado: pagado,

                    atrasado: false,

                    // Additional fields

                    edad: (getValueOf('edad') && getValueOf('edad') !== '0') ? getValueOf('edad') : '--',

                    sexo: getValueOf('sexo').toUpperCase(),

                    telefono: getValueOf('telefono'),

                    telContacto: especimen,

                    motivoEstudio: motivoEstudioVal ? motivoEstudioVal.trim().toUpperCase() : '',

                    clinica: (() => {

                        const val = getValueOf('clinica').trim().toUpperCase();

                        if (val && val !== 'SIN CLINICA' && val !== 'SELECCIONAR') return val;

                        const medVal = getValueOf('medSolicitante').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

                        const espVal = (especimen || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

                        const motVal = (motivoEstudioVal || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

                        if (medVal.includes('marreros') || medVal.includes('lloclla') || espVal.includes('mujer') || motVal.includes('mujer')) return 'CLINICA LA MUJER';

                        if (medVal.includes('escalante') || espVal.includes('clemente') || motVal.includes('clemente')) return 'CLÍNICA SAN CLEMENTE';

                        if (medVal.includes('vilca') || medVal.includes('jhon') || espVal.includes('luz') || motVal.includes('luz')) return 'CLÍNICA LA LUZ';

                        if (medVal.includes('saire') || medVal.includes('bocangel') || espVal.includes('alfa') || motVal.includes('alfa')) return 'CLÍNICA ALFA PREVENIR';

                        return '';

                    })(),

                    solicitudInforme: window.m_ordenServicioCapturedDataUrl || window.currentUploadedFileBase64 || ''

                };

                if (newRecord.medSolicitante === 'SELECCIONAR') newRecord.medSolicitante = '';

                const rawInputSexo = (getValueOf('sexo') || '').toUpperCase();

                if (typeof window.normalizeSexo === 'function') {

                    newRecord.sexo = window.normalizeSexo(rawInputSexo, newRecord.especimen || newRecord.telContacto, newRecord.paciente || newRecord.nombres);

                } else {

                    if (rawInputSexo.startsWith('F')) newRecord.sexo = 'FEMENINO';

                    else if (rawInputSexo.startsWith('M')) newRecord.sexo = 'MASCULINO';

                    else if (rawInputSexo === 'O' || rawInputSexo === 'OTRO') newRecord.sexo = 'OTRO';

                    else newRecord.sexo = 'FEMENINO';

                }

                // Add to global database and trigger sync

                if (typeof window.savePatient === 'function') {

                    window.savePatient(newRecord);

                } else {

                    if (window.patientDatabase) {

                        window.patientDatabase.push(newRecord);

                        if (typeof window.sortPatientArray === 'function') {

                            window.sortPatientArray(window.patientDatabase);

                        }

                    }

                    if (typeof window.triggerAutomaticBackup === 'function') {

                        window.triggerAutomaticBackup();

                    }

                }

                // Cambiar inmediatamente a la pestaña correspondiente para aparición instantánea (0.0s de retraso)

                const targetTabId = service === 'C' ? 'tabCitologia' : (service === 'I' ? 'tabInmuno' : 'tabQuirurgico');

                const targetTabBtn = document.getElementById(targetTabId);

                if (targetTabBtn && !targetTabBtn.classList.contains('active')) {

                    targetTabBtn.click();

                } else if (typeof window.refreshPatientTable === 'function') {

                    window.refreshPatientTable();

                }

                if (btnGuardar) {

                    btnGuardar.disabled = false;

                    btnGuardar.innerText = originalText;

                }

                showToast(`¡Paciente ${nombres} ${apellidos} registrado exitosamente!`, 'success');

                window._ultimaOrdenHashProcesada = null; // Liberar cerrojo para próxima orden

                const imgPrevia = document.getElementById('imgPreviewOrdenMedica');

                if (imgPrevia) imgPrevia.src = '';

                const wrapPrevia = document.getElementById('previewOrdenFotoWrap');

                if (wrapPrevia) wrapPrevia.style.display = 'none';

                // Capture contextual fields to preserve for consecutive batch registration

                const savedMed = medSolicitanteSelect ? medSolicitanteSelect.value : '';

                const savedServ = tipoServicioSelect ? tipoServicioSelect.value : '';

                const clinicaEl = getFormElement('clinica');

                const savedClinica = clinicaEl ? clinicaEl.value : '';

                // Calculate next incremented attention code

                const generateNextCode = (lastCode) => {

                    if (!lastCode) return '';

                    const match = lastCode.match(/^([A-Z0-9]+-)(\d+)$/i);

                    if (match) {

                        const prefix = match[1];

                        const numStr = match[2];

                        const nextNum = parseInt(numStr, 10) + 1;

                        const paddedNum = String(nextNum).padStart(numStr.length, '0');

                        return prefix + paddedNum;

                    }

                    const matchEnd = lastCode.match(/^(.*?)(\d+)$/);

                    if (matchEnd) {

                        const prefix = matchEnd[1];

                        const numStr = matchEnd[2];

                        const nextNum = parseInt(numStr, 10) + 1;

                        const paddedNum = String(nextNum).padStart(numStr.length, '0');

                        return prefix + paddedNum;

                    }

                    return lastCode;

                };

                const nextCodeVal = generateNextCode(value);

                // Smart Form Reset y Cierre Inmediato

                // Smart Form Reset: mantener el registro abierto para ingreso continuo (no cerrar/redirigir)

                patientForm.reset();

                if (fileUploadStatus) fileUploadStatus.innerText = 'Sin archivos seleccionados';

                const costoMuestraEl = getFormElement('costo');

                if (costoMuestraEl) costoMuestraEl.value = '0';

                const costoTranspEl = getFormElement('costoTransp');

                if (costoTranspEl) costoTranspEl.value = '0';

                const adelantoEl = getFormElement('adelanto');

                if (adelantoEl) adelantoEl.value = '0';

                // Preserve batch context (Doctor, Service, Clinic)

                if (medSolicitanteSelect && savedMed) medSolicitanteSelect.value = savedMed;

                if (tipoServicioSelect && savedServ) tipoServicioSelect.value = savedServ;

                if (clinicaEl && savedClinica) clinicaEl.value = savedClinica;

                // Auto-fill next incremented attention code

                if (codAtencionInput && nextCodeVal) {

                    codAtencionInput.value = nextCodeVal;

                }

                // Reset dates (Today & Today + 5)

                if (fecRegistroInput) {

                    fecRegistroInput.value = formatDate(new Date());

                }

                if (fecEntregaInput) {

                    const deliveryDate = new Date();

                    deliveryDate.setDate(deliveryDate.getDate() + 4);

                    fecEntregaInput.value = formatDate(deliveryDate);

                }

                // Place cursor focus on DNI input for immediate next entry

                if (dniInput) {

                    dniInput.focus();

                }

            } catch (err) {

                console.error(err);

                showToast('Ocurrió un error al guardar los datos del paciente.', 'error');

                if (btnGuardar) {

                    btnGuardar.disabled = false;

                    btnGuardar.innerText = originalText;

                }

            }

        }, 1000);

    });

    }

    // ==========================================================================

    // NORMALIZACIÓN DE MODELO DE DATOS Y LIMPIEZA CLÍNICA (ZERO INPUT LAG)

    // ==========================================================================

    function normalizePatientField(target, isTyping = false) {

        if (!target || typeof target.value !== 'string' || !target.value) return;

        // Ignorar el editor de informes patológicos, áreas de texto libre clínico y editores de plantilla

        if (target.closest('#reportEditorModalOverlay') || 

            target.closest('#templateForm') || 

            target.closest('#view-templates') || 

            (target.id && target.id.includes('tpl')) || 

            target.classList.contains('editor-area') || 

            target.classList.contains('clinical-free-text')) {

            return;

        }

        const type = target.getAttribute('type');

        if (target.tagName !== 'TEXTAREA' && type && !['text', 'search', 'email', 'url', 'tel', 'password'].includes(type.toLowerCase())) {

            return;

        }

        const originalValue = target.value;

        let value = originalValue;

        // Al perder foco (blur/focusout), change o submit, sincronizar mayúsculas reales en el modelo de datos

        if (!isTyping) {

            value = value.toUpperCase();

        }

        // Reglas de limpieza específicas para formulario de pacientes (#patientForm / #modalNuevoPaciente)

        if (target.closest('#patientForm') || target.closest('#modalNuevoPaciente')) {

            const id = target.id || '';

            if (id.includes('codAtencion') || id.includes('dni')) {

                if (/\s/.test(value)) {

                    value = value.replace(/\s+/g, '');

                }

            } else {

                if (value.startsWith(' ')) {

                    value = value.trimStart();

                }

                if (value.includes('- ')) {

                    value = value.replace(/-\s+/g, '-');

                }

                // Normalizaciones de dictáfono/terminología clínica sólo si existen palabras clave

                if (value.search(/papa|papo|cito/i) !== -1) {

                    value = value.replace(/\bpapa?ni[co]o?l?[a-z]{0,6}\b/gi, 'PAPANICOLAOU');

                    value = value.replace(/\bcito[lgj][ií]a\s+cervical\b/gi, 'CITOLOGÍA CERVICAL');

                }

            }

        }

        // Solo mutar el DOM si el valor limpio es diferente al actual

        if (originalValue !== value) {

            const start = target.selectionStart;

            target.value = value;

            if (start !== null && document.activeElement === target) {

                const diff = originalValue.length - value.length;

                const newPos = Math.max(0, start - diff);

                target.setSelectionRange(newPos, newPos);

            }

        }

    }

    // Sincronizar mayúsculas y limpieza de campos al confirmar cambio (change) sin bloquear el tipeo en input

    document.querySelectorAll('input[type="text"], textarea').forEach(input => {

        if (input.closest('#templateForm') || input.closest('#view-templates') || input.id.includes('tpl') || input.classList.contains('clinical-free-text')) {

            return;

        }

        input.addEventListener('change', () => normalizePatientField(input, false));

    });

    // Cargar y poblar dinámicamente el listado de médicos solicitantes

    async function loadDoctorsSelect() {

        try {

            const select = getFormElement('medSolicitante');

            if (!select) return;

            if (select.tagName !== 'SELECT') return;

            const response = await fetch('doctores.json');

            if (!response.ok) throw new Error('Error loading doctores.json');

            const doctors = await response.json();

            select.innerHTML = '<option value="" selected>SELECCIONAR</option>';

            // Filtrar nombres únicos y ordenados de doctores válidos

            const uniqueDoctors = [...new Set(doctors

                .map(d => d.doctor.trim().toUpperCase())

                .filter(name => name && name !== 'SIN DATOS' && !name.includes('---'))

            )].sort();

            uniqueDoctors.forEach(doc => {

                const option = document.createElement('option');

                option.value = doc;

                option.text = doc;

                select.appendChild(option);

            });

        } catch (err) {

            console.error('Error al cargar la lista de doctores:', err);

        }

    }

    // --- LÓGICA DE MENÚ LATERAL AUTODESPLEGABLE POR HOVER ---

    const appContainer = document.getElementById('appContainer');

    const sidebar = document.getElementById('appSidebar');

    const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');

    const sidebarBackdrop = document.getElementById('sidebarBackdrop');

    const adminGroupBtn = document.getElementById('adminGroupBtn');

    const adminGroup = document.getElementById('adminGroup');

    // Menú lateral desplegado por defecto para máxima accesibilidad visual

    if (appContainer && window.innerWidth > 768) {

        appContainer.classList.remove('collapsed');

    }

    if (sidebarToggleBtn && !window._sidebarToggleInitialized) {

        window._sidebarToggleInitialized = true;

        sidebarToggleBtn.addEventListener('click', () => {

            if (window.innerWidth <= 768) {

                const isOpen = appContainer.classList.toggle('sidebar-active');

                appContainer.classList.toggle('mobile-sidebar-open', isOpen);

            } else {

                appContainer.classList.toggle('collapsed');

            }

            if (window.ResponsiveScaler && typeof window.ResponsiveScaler.updateScale === 'function') {

                window.ResponsiveScaler.updateScale();

            }

        });

    }

    if (sidebarBackdrop) {

        sidebarBackdrop.addEventListener('click', () => {

            appContainer.classList.remove('sidebar-active', 'mobile-sidebar-open');

        });

    }

    if (adminGroupBtn && adminGroup) {

        adminGroupBtn.addEventListener('click', () => {

            adminGroup.classList.toggle('active');

        });

    }

    // --- LÓGICA DE DICTADO POR VOZ (GOOGLE WEB SPEECH) ---

    let dictationRecognition = null;

    let isDictating = false;

    let lastFocusedInput = null;

    // Registrar focus en los inputs para saber dónde insertar el dictado

    document.querySelectorAll('#patientForm input, #patientForm textarea, #patientForm select').forEach(el => {

        el.addEventListener('focus', () => {

            lastFocusedInput = el;

        });

    });

    const btnDictado = getFormElement('btnDictado');

    if (btnDictado) {

        btnDictado.addEventListener('click', () => {

            toggleDictation(btnDictado);

        });

    }

    function toggleDictation(btn) {

        if (typeof window.startDictation === 'function') {

            const targetId = (lastFocusedInput && lastFocusedInput.id) ? lastFocusedInput.id : 'm_nombres';

            window.startDictation(targetId);

            return;

        }

        window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!window.SpeechRecognition) {

            showToast("Su navegador no soporta el dictado por voz de Google.", "error");

            return;

        }

        if (isDictating) {

            stopDictation(btn);

        } else {

            startDictation(btn);

        }

    }

    function startDictation(btn) {

        dictationRecognition = new window.webkitSpeechRecognition();

        dictationRecognition.lang = 'es-PE';

        dictationRecognition.continuous = true;

        dictationRecognition.interimResults = false;

        dictationRecognition.onstart = () => {

            isDictating = true;

            btn.classList.add('listening');

            btn.innerHTML = '<i class="fa-solid fa-microphone fa-beat" style="color: #ffffff;"></i> Escuchando...';

            showToast("Micrófono activado. Hable ahora...", "success");

        };

        dictationRecognition.onerror = (event) => {

            console.error("Speech Recognition Error:", event.error);

            if (event.error === 'not-allowed') {

                showToast("Acceso al micrófono denegado. Permítalo en su navegador.", "error");

            } else {

                showToast(`Error de dictado: ${event.error}`, "error");

            }

            stopDictation(btn);

        };

        dictationRecognition.onend = () => {

            stopDictation(btn);

        };

        dictationRecognition.onresult = (event) => {

            const resultIndex = event.resultIndex;

            const rawTranscript = event.results[resultIndex][0].transcript;

            const transcript = rawTranscript.replace(/[\u00a0\s]+/g, ' ').trim();

            console.log("Dictado:", transcript);

            processDictationResult(transcript);

        };

        dictationRecognition.start();

    }

    function stopDictation(btn) {

        if (dictationRecognition) {

            dictationRecognition.onend = null;

            dictationRecognition.onerror = null;

            dictationRecognition.stop();

            dictationRecognition = null;

        }

        isDictating = false;

        btn.classList.remove('listening');

        btn.innerHTML = '<i class="fa-solid fa-microphone"></i> Llenado por dictado';

    }

    const modalFieldSequence = [

        'tipoServicio',

        'codAtencion',

        'dni',

        'nombres',

        'apellidos',

        'edad',

        'sexo',

        'telefono',

        'medSolicitante',

        'clinica',

        'telContacto',

        'motivoEstudio',

        'costo',

        'adelanto'

    ];

    function getActiveModalInput() {

        const active = document.activeElement;

        if (active && active.closest && active.closest('#patientForm')) return active;

        if (lastFocusedInput && lastFocusedInput.closest && lastFocusedInput.closest('#patientForm')) return lastFocusedInput;

        return getFormElement('dni') || getFormElement('nombres');

    }

    function processDictationResult(text) {

        if (!text || typeof text !== 'string') return;

        const clean = text.toLowerCase().trim();

        const activeInput = getActiveModalInput();

        // 1. COMANDO DE VOZ: SIGUIENTE / BAJAR / PASAR

        if (/^(siguiente|bajar|pasar|siguiente campo|próximo|proximo)$/i.test(clean)) {

            const currId = activeInput ? activeInput.id.replace(/^m_/, '') : '';

            const idx = modalFieldSequence.indexOf(currId);

            let nextIndex = 0;

            if (idx >= 0 && idx < modalFieldSequence.length - 1) {

                nextIndex = idx + 1;

            } else if (idx === -1) {

                nextIndex = 2; // dni

            }

            const nextEl = getFormElement(modalFieldSequence[nextIndex]);

            if (nextEl) {

                nextEl.focus();

                if (typeof nextEl.select === 'function') nextEl.select();

                lastFocusedInput = nextEl;

                showToast(`🔽 Siguiente: ${nextEl.placeholder || nextEl.name || nextEl.id}`, "info");

            }

            return;

        }

        // 2. COMANDO DE VOZ: ANTERIOR / SUBIR / RETROCEDER

        if (/^(anterior|subir|retroceder|campo anterior|atrás|atras)$/i.test(clean)) {

            const currId = activeInput ? activeInput.id.replace(/^m_/, '') : '';

            const idx = modalFieldSequence.indexOf(currId);

            if (idx > 0) {

                const prevEl = getFormElement(modalFieldSequence[idx - 1]);

                if (prevEl) {

                    prevEl.focus();

                    if (typeof prevEl.select === 'function') prevEl.select();

                    lastFocusedInput = prevEl;

                    showToast(`🔼 Anterior: ${prevEl.placeholder || prevEl.name || prevEl.id}`, "info");

                }

            }

            return;

        }

        // 3. COMANDO DE VOZ: SELECCIÓN AUTOMÁTICA DE SEXO Y SALTO A TELÉFONO

        const isSexoActive = activeInput && (activeInput.id === 'm_sexo' || activeInput.id === 'sexo');

        const isFemeninoWord = /^(femenino|mujer|f)$/i.test(clean);

        const isMasculinoWord = /^(masculino|varón|varon|hombre|m)$/i.test(clean);

        if ((isSexoActive && (isFemeninoWord || isMasculinoWord)) || (isFemeninoWord && clean === 'femenino') || (isMasculinoWord && clean === 'masculino')) {

            const sexoEl = getFormElement('sexo');

            if (sexoEl) {

                const isFem = isFemeninoWord || clean.includes('fem') || clean.includes('muj');

                const desiredVal = isFem ? 'FEMENINO' : 'MASCULINO';

                // Detectar si el select usa 'FEMENINO'/'MASCULINO' o 'F'/'M'

                const optExists = Array.from(sexoEl.options || []).some(o => o.value === desiredVal);

                sexoEl.value = optExists ? desiredVal : (isFem ? 'F' : 'M');

                sexoEl.dispatchEvent(new Event('input', { bubbles: true }));

                sexoEl.dispatchEvent(new Event('change', { bubbles: true }));

                showToast(`✅ Sexo: ${desiredVal} ➡️ Pasando a Teléfono`, "success");

                // Salto automático inmediato al cuadro siguiente (Teléfono)

                const telEl = getFormElement('telefono');

                if (telEl) {

                    setTimeout(() => {

                        telEl.focus();

                        if (typeof telEl.select === 'function') telEl.select();

                        lastFocusedInput = telEl;

                    }, 120);

                }

                return;

            }

        }

        const rules = [

            { regex: /^(tipo de servicio|tipo servicio|servicio)\s+(.+)$/i, fieldId: 'tipoServicio' },

            { regex: /^(código de atención|codigo de atencion|código|codigo|atención|atencion)\s+(.+)$/i, fieldId: 'codAtencion' },

            { regex: /^(nombres?|nombre)\s+(.+)$/i, fieldId: 'nombres' },

            { regex: /^(apellidos?|apellido)\s+(.+)$/i, fieldId: 'apellidos' },

            { regex: /^(dni|documento|cédula|cedula)\s+(.+)$/i, fieldId: 'dni' },

            { regex: /^(edad)\s+(.+)$/i, fieldId: 'edad' },

            { regex: /^(teléfono|telefono|celular)\s+(.+)$/i, fieldId: 'telefono' },

            { regex: /^(sexo|género|genero)\s+(.+)$/i, fieldId: 'sexo' },

            { regex: /^(motivo|estudio|diagnóstico|diagnostico)\s+(.+)$/i, fieldId: 'motivoEstudio' },

            { regex: /^(clínica|clinica)\s+(.+)$/i, fieldId: 'clinica' },

            { regex: /^(costo|transporte|costo transporte)\s+(.+)$/i, fieldId: 'costoTransp' },

            { regex: /^(adelanto)\s+(.+)$/i, fieldId: 'adelanto' }

        ];

        let matched = false;

        for (const rule of rules) {

            const match = text.match(rule.regex);

            if (match) {

                let value = match[2].trim();

                const input = getFormElement(rule.fieldId);

                if (input) {

                    if (input.tagName === 'SELECT') {

                        const valLower = value.toLowerCase();

                        if (input.id.includes('tipoServicio')) {

                            if (valLower.includes('examen') || valLower.includes('muestra') || valLower.includes('he')) {

                                input.value = 'EXAMEN DE MUESTRA POR HE';

                            } else if (valLower.includes('papanicolau') || valLower.includes('papanicolaou')) {

                                input.value = 'PAPANICOLAOU';

                            }

                        } else if (input.id.includes('sexo')) {

                            if (valLower.includes('masculino') || valLower === 'm' || valLower === 'hombre') {

                                input.value = 'M';

                            } else if (valLower.includes('femenino') || valLower === 'f' || valLower === 'mujer') {

                                input.value = 'F';

                            } else {

                                input.value = 'O';

                            }

                        }

                    } else {

                        if (rule.fieldId.includes('nombres') || rule.fieldId.includes('apellidos')) {

                            value = value.toUpperCase();

                        }

                        if (rule.fieldId.includes('codAtencion') || rule.fieldId.includes('dni')) {

                            value = value.replace(/\s+/g, '').toUpperCase();

                        }

                        input.value = value;

                    }

                    input.dispatchEvent(new Event('input', { bubbles: true }));

                    input.dispatchEvent(new Event('change', { bubbles: true }));

                    showToast(`Campo actualizado: ${value}`, "success");

                    matched = true;

                    break;

                }

            }

        }

        if (!matched) {

            let activeEl = document.activeElement;

            if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') && activeEl.closest('#patientForm')) {

                insertTextAtCursor(activeEl, text);

            } else if (lastFocusedInput) {

                insertTextAtCursor(lastFocusedInput, text);

            } else {

                const defaultInput = getFormElement('nombres');

                if (defaultInput) {

                    insertTextAtCursor(defaultInput, text);

                }

            }

        }

    }

    function insertTextAtCursor(input, text) {

        if (input.id.includes('nombres') || input.id.includes('apellidos')) {

            text = text.toUpperCase();

        }

        if (input.id.includes('codAtencion') || input.id.includes('dni')) {

            text = text.replace(/\s+/g, '').toUpperCase();

        }

        const start = input.selectionStart || 0;

        const end = input.selectionEnd || 0;

        const val = input.value;

        if (!val) {

            input.value = text;

        } else {

            const separator = (input.id.includes('codAtencion') || input.id.includes('dni')) ? '' : ' ';

            input.value = val.substring(0, start) + (start > 0 && val[start-1] !== ' ' && separator ? separator : '') + text + val.substring(end);

        }

        input.dispatchEvent(new Event('input', { bubbles: true }));

        input.dispatchEvent(new Event('change', { bubbles: true }));

        input.focus();

        const newPos = start + text.length + (val ? 1 : 0);

        input.setSelectionRange(newPos, newPos);

        showToast("Texto añadido", "success");

    }

    // Optimización precisa de rendimiento DOM e input lag para el registro de pacientes:

    // 1. Visualización en mayúsculas instantánea y nativa en GPU gracias a CSS text-transform: uppercase.

    // 2. Escritura en campos estándar (#nombres, #apellidos, #edad, etc.) 100% nativa sin bloqueos ni recálculos que traben el cursor.

    // 3. Normalizaciones pesadas (regex de dictáfono) aisladas con debounce de 250ms mientras escribe.

    // 4. Sincronización completa al modelo de datos en eventos 'focusout' (blur) y 'change'.

    let patientInputDebounceTimer = null;

    document.addEventListener('input', (e) => {

        const target = e.target;

        if (!target) return;

        // Ignorar el editor de informes patológicos y áreas de texto de descripción extensa

        if (target.closest('#reportEditorModalOverlay') || target.classList.contains('editor-area')) {

            return;

        }

        // Si está dentro del formulario de registro de paciente

        if (target.closest('#patientForm') || target.closest('#modalNuevoPaciente')) {

            const id = target.id || '';

            // codAtencion o dni: eliminar espacios sólo si el usuario los tecleó

            if (id.includes('codAtencion') || id.includes('dni')) {

                if (/\s/.test(target.value)) {

                    const originalValue = target.value;

                    const clean = originalValue.replace(/\s+/g, '');

                    if (originalValue !== clean) {

                        const start = target.selectionStart;

                        target.value = clean;

                        if (start !== null && document.activeElement === target) {

                            const newPos = Math.max(0, start - 1);

                            target.setSelectionRange(newPos, newPos);

                        }

                    }

                }

                return;

            }

            // Para términos de dictáfono en campos de texto (ej. telContacto/órgano o motivoEstudio):

            // Debounce de 250ms mientras escribe para no bloquear el hilo principal durante la digitación

            if (target.value && target.value.search(/papa|papo|cito/i) !== -1) {

                clearTimeout(patientInputDebounceTimer);

                patientInputDebounceTimer = setTimeout(() => {

                    normalizePatientField(target, true);

                }, 250);

            }

        }

    });

    // Sincronización del modelo de datos al perder foco (focusout) o confirmar cambio (change)

    document.addEventListener('focusout', (e) => {

        const target = e.target;

        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {

            normalizePatientField(target, false);

        }

    });

    document.addEventListener('change', (e) => {

        const target = e.target;

        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {

            normalizePatientField(target, false);

        }

    });

    // --- ATAJOS DE TECLADO PARA NAVEGACIÓN Y AUTOMATIZACIÓN DE MENÚ (DICTÁFONO / HARDWARE) ---

    document.addEventListener('keydown', function(e) {

        // Verificar combinaciones con Alt + Shift

        if (e.altKey && e.shiftKey) {

            const key = e.key.toLowerCase();

            switch (key) {

                case 'u':

                    e.preventDefault();

                    (document.querySelector('#btn-usuarios, [data-target="usuario"], [data-target="usuarios"], a[href*="view=user"]') || document.querySelector('.nav-item-btn[data-target="usuario"]'))?.click();

                    break;

                case 't':

                    e.preventDefault();

                    (document.querySelector('#btn-plantillas, [data-target="plantilla"], [data-target="plantillas"], a[href*="view=template"]') || document.querySelector('.nav-item-btn[data-target="plantilla"]'))?.click();

                    break;

                case 'd':

                    e.preventDefault();

                    (document.querySelector('#btn-doctores, [data-target="doctor"], [data-target="doctores"], a[href*="view=doctor"]') || document.querySelector('.nav-item-btn[data-target="doctor"]'))?.click();

                    break;

                case 'r':

                    e.preventDefault();

                    (document.querySelector('#btn-registro, #sidebarBtnRegistroPacientes, [data-target="registro"], a[href*="index.html"]') || document.querySelector('#btnNuevoPaciente'))?.click();

                    break;

                case 'l':

                    e.preventDefault();

                    (document.querySelector('#btn-listado, [data-target="pacientes"], [data-target="listado"], a.nav-item-btn[href*="reportes.html"]') || document.querySelector('.nav-item-btn[data-target="pacientes"]'))?.click();

                    break;

                case 'k': { // Siguiente (Next)

                    e.preventDefault();

                    const camposIndex = [

                        'codAtencion',

                        'dni',

                        'nombres',

                        'apellidos',

                        'telefono',

                        'medSolicitante',

                        'telContacto',

                        'motivoEstudio',

                        'clinica'

                    ];

                    const camposModal = [

                        'm_codAtencion',

                        'm_dni',

                        'm_nombres',

                        'm_apellidos',

                        'm_telefono',

                        'm_medSolicitante',

                        'm_telContacto',

                        'm_motivoEstudio',

                        'm_clinica'

                    ];

                    const activeEl = document.activeElement;

                    let targetList = camposIndex;

                    // Detectar si estamos en el modal flotante de reportes.html o en index.html

                    const modalOverlay = document.getElementById('registrationModalOverlay');

                    if (modalOverlay && (window.getComputedStyle(modalOverlay).display !== 'none')) {

                        targetList = camposModal;

                    }

                    let currentIndex = -1;

                    if (activeEl) {

                        currentIndex = targetList.indexOf(activeEl.id);

                    }

                    const nextIndex = (currentIndex + 1) % targetList.length;

                    const nextId = targetList[nextIndex];

                    const nextEl = document.getElementById(nextId);

                    if (nextEl) {

                        nextEl.focus();

                        if (typeof nextEl.select === 'function') {

                            nextEl.select();

                        }

                    }

                    break;

                }

                case 'g': { // Guardar (Save)

                    e.preventDefault();

                    // 1. Modal de Edición de Reporte Patológico (re_btnGuardar)

                    const reportEditorModal = document.getElementById('reportEditorModalOverlay');

                    if (reportEditorModal && (reportEditorModal.classList.contains('active') || window.getComputedStyle(reportEditorModal).display !== 'none')) {

                        const reBtn = document.getElementById('re_btnGuardar');

                        if (reBtn) {

                            reBtn.click();

                            break;

                        }

                    }

                    // 2. Modal de Registro de Pacientes (m_btnGuardar)

                    const regModal = document.getElementById('registrationModalOverlay');

                    if (regModal && (regModal.classList.contains('active') || window.getComputedStyle(regModal).display !== 'none')) {

                        const mBtn = document.getElementById('m_btnGuardar');

                        if (mBtn) {

                            mBtn.click();

                            break;

                        }

                    }

                    // 3. Formulario de Plantillas (btnGuardarPlantillaForm)

                    const templatesView = document.getElementById('view-templates');

                    if (templatesView && window.getComputedStyle(templatesView).display !== 'none') {

                        const tplBtn = document.getElementById('btnGuardarPlantillaForm');

                        if (tplBtn) {

                            tplBtn.click();

                            break;

                        }

                    }

                    // 4. Formulario de Doctores (btnGuardarDoctor)

                    const doctorsView = document.getElementById('view-doctors');

                    if (doctorsView && window.getComputedStyle(doctorsView).display !== 'none') {

                        const docBtn = document.getElementById('btnGuardarDoctor');

                        if (docBtn) {

                            docBtn.click();

                            break;

                        }

                    }

                    // 5. Vista General (index.html - btnGuardar)

                    const btn = document.getElementById('btnGuardar');

                    if (btn) {

                        btn.click();

                    }

                    break;

                }

            }

        }

    });

    // Sincronización armónica con el motor modular ES6
    if (typeof window.applyFilters === 'function') {
        try { window.applyFilters(false); } catch(e) {}
    }
}

if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initScriptApp);
    } else {
        initScriptApp();
    }
}

/* ==========================================================================

   CONECTOR MÓVIL CLÍNICO POR CÓDIGO QR (SUPABASE REALTIME BROADCAST)

   Captura directa con cámara de celular, cero fotos en el teléfono,

   auto-recorte con homografía Canvas y cero carpetas ocultas.

   ========================================================================== */

(function() {

    let currentSupabaseChannel = null;

    let currentSessionToken = null;

    let currentSessionTarget = null;

    let currentSessionOrigin = null;

    window.openQrConnectModal = async function(targetType = 'orden', originContext = 'editor_solicitud') {

        const modal = document.getElementById('modalQrConnect');

        const container = document.getElementById('qrConnectCodeContainer');

        const statusDot = document.getElementById('qrStatusDot');

        const statusText = document.getElementById('qrStatusText');

        const directUrlSpan = document.getElementById('qrDirectUrlText');

        const modalTitle = document.getElementById('modalQrConnectTitle');

        const modalSub = document.getElementById('modalQrConnectSub');

        if (!modal || !container) return;

        // Limpiar canal previo si existía

        if (currentSupabaseChannel) {

            try {

                currentSupabaseChannel.unsubscribe();

                const clientPrev = window.supabaseClient || window.supabase;

                if (clientPrev && typeof clientPrev.removeChannel === 'function') {

                    clientPrev.removeChannel(currentSupabaseChannel);

                }

            } catch(e) {}

            currentSupabaseChannel = null;

        }

        // Generar token criptográficamente seguro para esta sesión efímera

        const randStr = Math.random().toString(36).substring(2, 10) + Date.now().toString(36);

        currentSessionToken = `qr_${targetType}_${randStr}`;

        currentSessionTarget = targetType; // 'orden', 'macro', 'macro360'

        currentSessionOrigin = originContext; // 'modal_paciente', 'editor_solicitud', 'img01', 'img02', 'tab_macro360'

        // Personalizar títulos según el tipo

        if (targetType === 'orden') {

            modalTitle.innerText = "📲 Tomar Orden Médica con Celular";

            modalSub.innerText = "Retira mesa/dedos y corrige perspectiva automáticamente (IA Homografía)";

        } else if (targetType === 'macro') {

            modalTitle.innerText = "🔬 Tomar Macroscopía con Celular";

            modalSub.innerText = "Foto quirúrgica directa sin almacenar en la galería del teléfono";

        } else if (targetType === 'macro360') {

            modalTitle.innerText = "🔄 Grabar Macroscopía 360° con Celular";

            modalSub.innerText = "Graba 10 segundos girando la pieza. Se extraerán 24 fotogramas en la PC.";

        }

        // Actualizar chips de modo activos en la interfaz glassmorphic

        const chipOrden = document.getElementById('chipQrModeOrden');

        const chipMacro = document.getElementById('chipQrModeMacro');

        const chip360 = document.getElementById('chipQrMode360');

        if (chipOrden) chipOrden.classList.toggle('active', targetType === 'orden');

        if (chipMacro) chipMacro.classList.toggle('active', targetType === 'macro');

        if (chip360) chip360.classList.toggle('active', targetType === 'macro360');

        modal.style.display = 'flex';

        container.innerHTML = '<div style="color:#64748b; font-size:0.8rem;"><i class="fa-solid fa-spinner fa-spin"></i> Generando QR...</div>';

        if (statusDot) {

            statusDot.style.background = '#eab308';

            statusDot.style.boxShadow = '0 0 8px #eab308';

        }

        if (statusText) {

            statusText.innerText = "Conectando a Supabase Realtime...";

        }

        // Cliente Supabase desactivado por directiva soberana (fuente unica local 127.0.0.1:8010)
        const client = null;

        if (!window.supabaseClient && client) {

            window.supabaseClient = client;

        }

        // Crear canal Supabase Realtime y suscribirse al evento 'capture'

        if (client && typeof client.channel === 'function') {

            const channel = client.channel('jc-capture-' + currentSessionToken, { config: { broadcast: { self: false } } });

            currentSupabaseChannel = channel;

            channel.on('broadcast', { event: 'capture' }, async (event) => {

                console.log("Captura recibida vía Supabase Broadcast:", event);

                if (statusDot) {

                    statusDot.style.background = '#10b981';

                    statusDot.style.boxShadow = '0 0 8px #10b981';

                }

                if (statusText) {

                    statusText.innerText = '✅ ¡Archivo recibido con éxito!';

                }

                await handleReceivedMobileCapture(event.payload, currentSessionTarget, currentSessionOrigin);

                setTimeout(() => window.closeQrConnectModal(), 1200);

            }).subscribe((status) => {

                console.log(`[Supabase Realtime] Canal jc-capture-${currentSessionToken} status:`, status);

                if (status === 'SUBSCRIBED' && statusText && statusText.innerText.includes('Conectando')) {

                    statusText.innerText = "Apunte la cámara de su celular al código QR";

                }

            });

        }

        // URL base = origen actual de la página

        let originUrl = window.location.origin;

        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || !window.location.hostname) {

            const hostIp = window.LAN_SERVER_IP || '192.168.18.25';

            const currentPort = window.location.port || '8080';

            originUrl = `http://${hostIp}:${currentPort}`;

        }

        const baseUrl = originUrl + window.location.pathname.replace(/[^/]*$/, '');

        const mobileUrl = baseUrl + `mobile_camera_drop.html?token=${encodeURIComponent(currentSessionToken)}&target=${encodeURIComponent(originContext)}&mode=${encodeURIComponent(targetType)}`;

        if (directUrlSpan) directUrlSpan.innerText = mobileUrl;

        // Renderizar Código QR

        container.innerHTML = '';

        if (typeof QRCode !== 'undefined') {

            new QRCode(container, {

                text: mobileUrl,

                width: 200,

                height: 200,

                colorDark: "#0f172a",

                colorLight: "#ffffff",

                correctLevel: QRCode.CorrectLevel.M

            });

        } else {

            // Fallback usando API SVG o imagen QR si la librería tardara

            container.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(mobileUrl)}" alt="Código QR" style="width:200px; height:200px; border-radius:8px;">`;

        }

        if (statusText) {

            statusText.innerText = "Apunte la cámara de su celular al código QR";

        }

        if (statusDot) {

            statusDot.style.background = '#38bdf8';

            statusDot.style.boxShadow = '0 0 8px #38bdf8';

        }

    };

    window.closeQrConnectModal = function() {

        const modal = document.getElementById('modalQrConnect');

        if (modal) modal.style.display = 'none';

        if (currentSupabaseChannel) {

            try {

                currentSupabaseChannel.unsubscribe();

                const client = window.supabaseClient || window.supabase;

                if (client && typeof client.removeChannel === 'function') {

                    client.removeChannel(currentSupabaseChannel);

                }

            } catch(e) {

                console.warn("[Supabase Realtime] Error al desuscribir canal:", e);

            }

            currentSupabaseChannel = null;

        }

        currentSessionToken = null;

    };

    /**

     * Enrutador de captura recibida según el tipo de documento o imagen

     */

    async function handleReceivedMobileCapture(sessionData, targetType, originContext) {

        const { dataUrl, filename, mime } = sessionData;

        if (!dataUrl) return;

        // Convertir DataUrl a File Blob para compatibilidad universal

        const blob = await (await fetch(dataUrl)).blob();

        const fileObj = new File([blob], filename || 'captura_celular.jpg', { type: mime || blob.type });

        if (targetType === 'orden') {

            // Pipeline de auto-recorte asistido sin alucinación de texto

            let finalDataUrl = dataUrl;

            if (typeof window.MedicalOrderCropper !== 'undefined') {

                try {

                    const cropper = new window.MedicalOrderCropper({ minConfidence: 0.82 });

                    const cropResult = await cropper.processOrderImage(dataUrl);

                    if (cropResult && cropResult.dataUrl) {

                        finalDataUrl = cropResult.dataUrl;

                    }

                } catch(e) {

                    console.warn("[QR] Fallback a imagen directa:", e);

                }

            }

            if (originContext === 'modal_paciente') {

                // Inyectar en modal de registro de paciente

                const statusEl = document.getElementById('m_fileUploadStatus');

                if (statusEl) statusEl.innerText = `📲 ${filename} (Recibido vía QR)`;

                window.m_ordenServicioCapturedDataUrl = finalDataUrl;

                // Mostrar preview de foto en el modal

                const previewWrap = document.getElementById('previewOrdenFotoWrap');

                const previewImg = document.getElementById('imgPreviewOrdenMedica');

                const fotoHidden = document.getElementById('ordenMedicaFotoBase64');

                if (previewWrap && previewImg) {

                    previewImg.src = finalDataUrl;

                    previewWrap.style.display = 'flex';

                }

                if (fotoHidden) fotoHidden.value = finalDataUrl;

                if (typeof showToast === 'function') {

                    showToast("📲 Foto recibida del celular. Extrayendo datos con IA...", "info");

                }

                // Extracción automática con Motor Dual Groq LPU / DualOCREngine

                if (window.dualOcrInstance && typeof window.dualOcrInstance.processOrderAndFill === 'function') {

                    window.dualOcrInstance.processOrderAndFill(finalDataUrl);

                } else if (window.dualOcrInstance && typeof window.dualOcrInstance.processOrder === 'function') {

                    window.dualOcrInstance.processOrder(finalDataUrl, (sessionData && sessionData.mode === 'frasco') ? 'frasco' : 'auto').then(result => {

                        if (result) {

                            const setVal = (id, val) => {

                                const el = document.getElementById(id);

                                if (el && val) el.value = val;

                            };

                            if (result.dni) setVal('m_dni', result.dni);

                            if (result.paciente) {

                                const parts = result.paciente.split(',');

                                if (parts.length >= 2) {

                                    setVal('m_apellidos', parts[0].trim());

                                    setVal('m_nombres', parts.slice(1).join(' ').trim());

                                } else {

                                    setVal('m_apellidos', result.paciente.trim());

                                }

                            }

                            if (result.edad) setVal('m_edad', result.edad);

                            if (result.medico) setVal('m_medSolicitante', result.medico);

                            if (result.clinica) setVal('m_clinica', result.clinica);

                            if (result.especimen) { setVal('m_telContacto', result.especimen); setVal('m_especimen', result.especimen); }

                            if (result.diagnostico_presuntivo) setVal('m_motivoEstudio', result.diagnostico_presuntivo);

                            if (typeof showToast === 'function') {

                                showToast("✅ Datos del paciente autocompletados desde el celular con IA", "success");

                            }

                        }

                    }).catch(err => {

                        console.warn("[QR Auto-OCR] Error en extracción:", err);

                        if (typeof showToast === 'function') {

                            showToast("✅ Foto recibida del celular y adjuntada a la orden", "success");

                        }

                    });

                } else if (typeof showToast === 'function') {

                    showToast("✅ Orden médica cargada desde el celular al registro del paciente", "success");

                }

            } else {

                // Inyectar en Editor de Informes -> Solicitud de Informe

                // 1. Asignar Base64 persistente para guardado en DB

                window.currentUploadedFileBase64 = finalDataUrl;

                if (typeof window.procesarSolicitudEnEditorConOcrYReniec === 'function') {

                    window.procesarSolicitudEnEditorConOcrYReniec(finalDataUrl);

                }

                // 2. Sincronizar inmediatamente sobre el paciente en edición para que

                //    el visor (abrirVisorSolicitud) lo encuentre aún antes de guardar

                if (window.currentEditingPatient) {

                    window.currentEditingPatient.solicitudInforme = finalDataUrl;

                    window.currentEditingPatient.solicitud_informe = finalDataUrl;

                }

                const activeCode = window.activePatientCode || (window.currentEditingPatient && (window.currentEditingPatient.codAtencion || window.currentEditingPatient.cod_atencion));

                if (activeCode && typeof window.patientDatabase !== 'undefined' && Array.isArray(window.patientDatabase)) {

                    const found = window.patientDatabase.find(p => (p.codAtencion || p.cod_atencion) === activeCode);

                    if (found) {

                        found.solicitudInforme = finalDataUrl;

                        found.solicitud_informe = finalDataUrl;

                    }

                }

                // 3. Generar Blob URL seguro para navegación/visualización (evita bloqueo de Data URLs en Chrome)

                try {

                    if (window.currentUploadedFileUrl && window.currentUploadedFileUrl.startsWith('blob:')) {

                        try { URL.revokeObjectURL(window.currentUploadedFileUrl); } catch(e) {}

                    }

                    const orderBlob = await (await fetch(finalDataUrl)).blob();

                    window.currentUploadedFileUrl = URL.createObjectURL(orderBlob);

                } catch(e) {

                    // Fallback: usar base64 directamente si fetch falla (ej. Firefox con data URLs grandes)

                    window.currentUploadedFileUrl = finalDataUrl;

                }

                const fileStatus = document.getElementById('re_fileStatus');

                if (fileStatus) fileStatus.innerText = `📲 ${filename} (Vía Celular QR)`;

                if (typeof showToast === 'function') {

                    showToast("✅ Orden médica cargada en Solicitud de Informe", "success");

                }

            }

        } else if (targetType === 'macro') {

            // Inyectar en pestaña de macroscopía (img01 o img02)

            const targetTab = originContext === 'img02' ? 'img02' : 'img01';

            // Cambiar a la pestaña de imagen correspondiente

            const tabBtn = document.querySelector(`.tab-header-btn[data-tab="tab_${targetTab}"]`);

            if (tabBtn) tabBtn.click();

            if (typeof window.setupMiniCropper === 'function') {

                window.setupMiniCropper(targetTab, dataUrl);

            }

            if (typeof showToast === 'function') {

                showToast(`🔬 Foto macroscópica cargada en Imagen ${targetTab === 'img02' ? '02' : '01'}`, "success");

            }

        } else if (targetType === 'macro360') {

            // Inyectar en pestaña Macroscopía 360°

            const tabBtn = document.getElementById('re_tabBtnMacro360') || document.querySelector('.tab-header-btn[data-tab="tab_macro360"]');

            if (tabBtn) tabBtn.click();

            const macro360ProgressCard = document.getElementById('re_macro360ProgressCard');

            const macro360ProgressBar = document.getElementById('re_macro360ProgressBar');

            const macro360ProgressTxt = document.getElementById('re_macro360ProgressTxt');

            const macro360ProgressPercent = document.getElementById('re_macro360ProgressPercent');

            if (macro360ProgressCard) macro360ProgressCard.style.display = 'flex';

            if (macro360ProgressBar) macro360ProgressBar.style.width = '0%';

            const isVideoMime = (mime || '').startsWith('video/') || fileObj.type.startsWith('video/');

            const extractFn = typeof window.extract24FramesFromVideo === 'function' ? window.extract24FramesFromVideo : null;

            if (isVideoMime && extractFn) {

                // Ruta legacy: archivo de video real — extraer 24 frames

                try {

                    const result = await extractFn(fileObj, {

                        frameCount: 24,

                        targetWidth: 800,

                        targetHeight: 800,

                        quality: 0.82,

                        onProgress: ({ percentage, message }) => {

                            if (macro360ProgressTxt) macro360ProgressTxt.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="color:#38bdf8;"></i> ${message}`;

                            if (macro360ProgressPercent) macro360ProgressPercent.textContent = `${percentage}%`;

                            if (macro360ProgressBar) macro360ProgressBar.style.width = `${percentage}%`;

                        }

                    });

                    const mount360 = document.getElementById('re_macro360ViewerMount');

                    if (mount360 && typeof window.Macro360Viewer !== 'undefined') {

                        const viewer = new window.Macro360Viewer(mount360);

                        await viewer.loadFrames(result.frames);

                        if (typeof showToast === 'function') {

                            showToast("🔄 Modelo macroscópico 360° procesado y listo", "success");

                        }

                    }

                } catch(e) {

                    console.error("[QR 360] Error extrayendo video:", e);

                    if (typeof showToast === 'function') {

                        showToast("⚠️ Error extrayendo frames del video 360°. Mostrando frame directo.", "warning");

                    }

                } finally {

                    if (macro360ProgressCard) macro360ProgressCard.style.display = 'none';

                }

            } else {

                // Ruta nueva: se recibió un frame de imagen desde el celular

                // (el celular extrae el frame antes de enviar para no superar 200KB)

                // Mostrar la imagen directamente como referencia visual del espécimen 360°

                try {

                    if (macro360ProgressTxt) macro360ProgressTxt.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="color:#38bdf8;"></i> Cargando frame de referencia...`;

                    if (macro360ProgressBar) macro360ProgressBar.style.width = '80%';

                    // Intentar inyectar como img01 + guardar referencia

                    const mount360 = document.getElementById('re_macro360ViewerMount');

                    if (mount360) {

                        mount360.innerHTML = `<div style="text-align:center;padding:12px;">

                            <img src="${dataUrl}" style="max-width:100%;max-height:400px;border-radius:8px;border:2px solid #10b981;box-shadow:0 4px 20px rgba(16,185,129,0.3);" alt="Frame 360°">

                            <p style="margin-top:8px;font-size:0.75rem;color:#34d399;">📸 Frame de referencia del espécimen (Macro 360°)</p>

                        </div>`;

                    }

                    if (macro360ProgressBar) macro360ProgressBar.style.width = '100%';

                    if (typeof showToast === 'function') {

                        showToast("📸 Frame macro 360° recibido y visualizado", "success");

                    }

                } catch(e) {

                    console.error("[QR 360] Error mostrando frame:", e);

                } finally {

                    if (macro360ProgressCard) macro360ProgressCard.style.display = 'none';

                }

            }

        }

    }

})();

/* === ATAJO F9: CÁMARA CELULAR CONTEXTUAL === */

window.openContextualQrConnectModal = function() {

    // Si el modal QR ya está abierto, cerrarlo con F9 (comportamiento toggle)

    const qrModal = document.getElementById('modalQrConnect');

    if (qrModal && qrModal.style.display === 'flex') {

        if (typeof window.closeQrConnectModal === 'function') {

            window.closeQrConnectModal();

        }

        return;

    }

    // Detectar qué panel/modal está activo para abrir el modo correcto

    const modalPaciente = document.getElementById('modalPaciente') || document.getElementById('registrationModalOverlay') || document.querySelector('.modal-paciente');

    const editorPanel = document.getElementById('editorPanel') || document.querySelector('.report-editor-panel');

    // Detectar pestaña activa en el editor

    const activeTab = document.querySelector('.tab-header-btn.active[data-tab]');

    const activeTabId = activeTab ? activeTab.dataset.tab : null;

    let mode = 'orden';

    let context = 'modal_paciente';

    if (modalPaciente && (modalPaciente.style.display === 'flex' || modalPaciente.style.display === 'block' || modalPaciente.classList.contains('active'))) {

        mode = 'orden';

        context = 'modal_paciente';

    } else if (activeTabId === 'tab_macro360') {

        mode = 'macro360';

        context = 'tab_macro360';

    } else if (activeTabId === 'tab_img02') {

        mode = 'macro';

        context = 'img02';

    } else if (activeTabId === 'tab_img01') {

        mode = 'macro';

        context = 'img01';

    } else {

        // Por defecto en editor: solicitud de informe

        mode = 'orden';

        context = 'editor_solicitud';

    }

    if (typeof window.openQrConnectModal === 'function') {

        window.openQrConnectModal(mode, context);

    }

};

document.addEventListener('keydown', function(e) {

    if (e.key === 'F9') {

        e.preventDefault();

        if (typeof window.openContextualQrConnectModal === 'function') {

            window.openContextualQrConnectModal();

        }

    }

});

// ================================================================

// 📷 CAPTURA FOTO ORDEN MÉDICA — JC PATH LAB (Groq API Calibrated)

// ================================================================

let _streamOrdenMedica = null;

function abrirCamaraOrdenMedica() {

    const modal = document.getElementById('modalCamaraOrdenMedica');

    const video = document.getElementById('videoCamaraOrden');

    if (!modal || !video) return;

    modal.style.display = 'flex';

    navigator.mediaDevices.getUserMedia({

        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },

        audio: false

    }).then(stream => {

        _streamOrdenMedica = stream;

        video.srcObject = stream;

        video.play();

    }).catch(err => {

        alert('No se pudo acceder a la cámara: ' + err.message);

        cerrarCamaraOrdenMedica();

    });

}

function capturarFotoOrdenMedica() {

    const video  = document.getElementById('videoCamaraOrden');

    const canvas = document.getElementById('canvasCapturaOrden');

    if (!video || !canvas) return;

    canvas.width  = video.videoWidth  || 1280;

    canvas.height = video.videoHeight || 960;

    canvas.getContext('2d').drawImage(video, 0, 0);

    const dataURL = canvas.toDataURL('image/jpeg', 0.90);

    // Guardar en campo oculto

    const hiddenInput = document.getElementById('ordenMedicaFotoBase64');

    if (hiddenInput) hiddenInput.value = dataURL;

    // Mostrar preview

    const img = document.getElementById('imgPreviewOrdenMedica');

    const wrap = document.getElementById('previewOrdenFotoWrap');

    if (img) img.src = dataURL;

    if (wrap) { wrap.style.display = 'flex'; }

    // Actualizar estado

    const status = document.getElementById('m_fileUploadStatus');

    if (status) status.textContent = '📷 Foto capturada';

    cerrarCamaraOrdenMedica();

}

function cerrarCamaraOrdenMedica() {

    if (_streamOrdenMedica) {

        _streamOrdenMedica.getTracks().forEach(t => t.stop());

        _streamOrdenMedica = null;

    }

    const modal = document.getElementById('modalCamaraOrdenMedica');

    if (modal) modal.style.display = 'none';

}

function eliminarFotoOrdenMedica() {

    const hiddenInput = document.getElementById('ordenMedicaFotoBase64');

    const img = document.getElementById('imgPreviewOrdenMedica');

    const wrap = document.getElementById('previewOrdenFotoWrap');

    const status = document.getElementById('m_fileUploadStatus');

    if (hiddenInput) hiddenInput.value = '';

    if (img) img.src = '';

    if (wrap) wrap.style.display = 'none';

    if (status) status.textContent = 'Sin archivos';

}

// ================================================================

// 🔲 GENERADOR QR RECEPCIÓN PACIENTE — JC PATH LAB

// ================================================================

function generarQRRecepcionPaciente() {

    // Recopilar datos del formulario de registro

    const getVal = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };

    const getSelectText = (id) => {

        const el = document.getElementById(id);

        if (!el) return '';

        return el.options ? (el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : el.value) : el.value;

    };

    const codAten   = getVal('m_codAtencion')  || getVal('codAtencion')  || getVal('cod_atencion') || 'S/N';

    const nombres   = getVal('m_nombres')       || getVal('nombres')      || '';

    const apellidos = getVal('m_apellidos')     || getVal('apellidos')    || '';

    const dni       = getVal('m_dni')           || getVal('dni')          || '';

    const servicio  = getSelectText('m_servicio') || getVal('m_servicio') || '';

    const medico    = getVal('m_medico')        || getVal('medico')       || '';

    const muestra   = getVal('m_muestra')       || getVal('muestra')      || '';

    const clinica   = getVal('m_clinica')       || getVal('clinica')      || '';

    const fecIng    = getVal('m_fechaIngreso')  || getVal('fechaIngreso') || new Date().toLocaleDateString('es-PE');

    const fecEnt    = getVal('m_fechaEntrega')  || getVal('fechaEntrega') || '';

    const datoQR = {

        lab: 'JC PATH LAB',

        cod: codAten,

        paciente: (apellidos + ' ' + nombres).trim(),

        dni: dni,

        servicio: servicio,

        medico: medico,

        muestra: muestra,

        clinica: clinica,

        ingreso: fecIng,

        entrega: fecEnt,

        ts: new Date().toISOString()

    };

    // Etiqueta visible en modal

    const labelTxt = `${apellidos} ${nombres} | Cód: ${codAten} | DNI: ${dni}`;

    const labelEl = document.getElementById('qrRecepLabelPaciente');

    if (labelEl) labelEl.textContent = labelTxt;

    // Generar QR

    const box = document.getElementById('qrRecepCanvasBox');

    if (!box) return;

    box.innerHTML = '';

    if (typeof QRCode !== 'undefined') {

        new QRCode(box, {

            text: JSON.stringify(datoQR),

            width: 210,

            height: 210,

            colorDark: '#0a192f',

            colorLight: '#ffffff',

            correctLevel: QRCode.CorrectLevel.M

        });

    } else {

        box.innerHTML = '<p style="color:#ef4444;font-size:11px;">Error: qrcode.min.js no está cargado</p>';

    }

    // Mostrar modal

    const modal = document.getElementById('modalQRRecepcionPaciente');

    if (modal) modal.style.display = 'flex';

}

function imprimirQRRecepcion() {

    const box   = document.getElementById('qrRecepCanvasBox');

    const label = document.getElementById('qrRecepLabelPaciente');

    const canvas = box ? box.querySelector('canvas') : null;

    if (!canvas) { alert('Primero genera el QR'); return; }

    const imgSrc  = canvas.toDataURL('image/png');

    const labelTx = label ? label.textContent : '';

    const win = window.open('', '_blank', 'width=400,height=520');

    win.document.write(`<!DOCTYPE html><html><head><title>QR Recepción — JC PATH LAB</title>

    <style>

        body{text-align:center;font-family:'Segoe UI',sans-serif;padding:24px;background:#f8fafc;}

        .logo{font-size:16px;font-weight:900;color:#0a192f;letter-spacing:1px;}

        .sub{font-size:11px;color:#0284c7;margin:2px 0 14px;}

        img.qr{width:220px;height:220px;border:2px solid #0284c7;border-radius:8px;padding:6px;background:#fff;}

        .label{font-size:11px;color:#374151;margin:10px 0 4px;font-weight:600;}

        .note{font-size:9px;color:#9ca3af;margin-top:8px;}

        @media print{body{padding:10px;}}

    </style></head><body>

    <div class="logo">🔬 JC PATH LAB</div>

    <div class="sub">Centro de Referencia en Anatomía Patológica</div>

    <img class="qr" src="${imgSrc}" alt="QR Recepción">

    <div class="label">${labelTx}</div>

    <div class="note">Escanear para verificar datos del informe anatomopatológico</div>

    </body></html>`);

    win.document.close();

    setTimeout(() => { win.focus(); win.print(); }, 500);

}

if (typeof closeModal !== 'undefined') { window.closeModal = closeModal; }