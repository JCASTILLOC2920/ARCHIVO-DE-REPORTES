# MÓDULO: CATÁLOGO DE DOCTORES Y CLÍNICAS
**Director General y Patólogo Principal:** Dr. Josehp Christopher Castillo Cuenca  
**Laboratorio:** JC PATH LAB — Anatomía Patológica  
**Módulo:** `LISTADEDOCTORES`  
**Entorno:** `C:\Users\HP\Desktop\repositorio\ARCHIVO DE REPORTES2\LISTADEDOCTORES\`  
**Estado:** Totalmente Autónomo e Independiente  
**Modo de Base de Datos:** 100% Offline • Integración Soberana Docker n8n • Bóveda Local Determinista  
**Fecha de Creación:** 09/11/2026  

---

## 1. DESCRIPCIÓN DEL MÓDULO
Gestión del catálogo de médicos solicitantes con número de colegiatura (CMP/RNE) e inferencia bayesiana de clínicas de procedencia.

---

## 2. ARCHIVOS QUE COMPONEN ESTE MÓDULO
- [`doctores.json`](./doctores.json)
- [`catalogo_bayesiano_doctores_clinicas.json`](./catalogo_bayesiano_doctores_clinicas.json)
- [`ui_admin.js`](./ui_admin.js)

---

## 3. INDEPENDENCIA Y CONEXIONES CON EL SISTEMA
- **Desconexión Soberana de Red:** No realiza peticiones a Docker n8n ni a Supabase en la nube.
- **Banco de Datos Local:** Funciona con almacenamiento `localStorage` y banco sintético de pacientes en memoria.
- **Rutas Relativas:** Conectado a los estilos globales y utilitarios (`../style.css`, `../reportes.css`, `../utils.js`) ubicados en la raíz.

---

## 4. BITÁCORA HISTÓRICA DE ACTUALIZACIONES
- **09/11/2026:** Creación e independización del módulo en `ARCHIVO DE REPORTES2`. Purgado de archivos residuales (.bak).
- **10/11/2026:** Purga de Supabase, conexion de rutas relativas ../ y persistencia con webhooks Docker n8n.
