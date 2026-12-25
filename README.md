# ARCHIVO DE REPORTES — JC Path Lab

## Arquitectura Vigente (Opción A — 100 % GitHub Cifrado 24/7)
- **Frontend:** GitHub Pages (`index.html`, `login.html`, `reportes.html`, `imprimir.html`, `main.js`, `db_service.js`, `users_db.js`).
- **Almacenamiento cifrado:** carpeta `vault/` con cifrado por sobre (`AES-256-GCM` + `PBKDF2-HMAC-SHA256` `600,000` iteraciones).
  - `vault/auth_manifest.json`: metadatos públicos de cuenta (`username`, `rol`, `clinica_id`, `salt_hex`, `vault_file`), sin secretos ni datos de pacientes.
  - `vault/clinica_<id>.enc.json`: bóveda aislada por clínica/médico con su `DEK` aleatoria envuelta por usuario.
  - `vault/admin_<user>.enc.json`: bóveda maestra admin (incluye los registros completos, fotos, mapa de `DEK` por clínica y token GitHub cifrado).
- **Respaldo Maestro Local:** `E:\COLMENA\CEREBRODUPLEX\DATA_MAESTRA_REPORTES\master_reportes.db` (SQLite WAL en texto normal fuera de Git).

## Reglas de Negocio Inviolables
1. **Publicación inmediata al guardar:** al guardar desde cualquier PC con sesión `admin`, se re-cifra y actualiza la bóveda de la clínica afectada y las bóvedas admin vía GitHub Contents API (`PUT`).
2. **Semáforo clínico:** **🔴 Rojo** = registrado pendiente / sin firma; **🟢 Verde** = diagnóstico completo y firmado.
3. **Separación estricta de áreas y orden:** `Q` solo en Quirúrgicos (`HE`), `C` solo en Citología (`C`), orden correlativo `cod_anio DESC, cod_num DESC`.
4. **Privacidad médica:** `medico_cmp` y `medico_rne` son únicamente de uso interno en `master_reportes.db` (nunca se exponen en tabla ni PDF).

## Prohibiciones Absolutas
- **PROHIBIDO** usar Supabase, Cloudflare (`trycloudflare.com`), ngrok o servicios externos de terceros.
- **PROHIBIDO** subir archivos `.db`/`.sqlite`, contraseñas, tokens en plano o `_PRIVADO_ACCESOS_CLINICAS.txt` a Git.
- **PROHIBIDO** crear archivos de prueba permanentes en el repositorio.

## Regla Oficial de Red de Clínicas (Autorización Permanente)
- Las cuentas de clínica pertenecen a una **red de clínicas que trabajan juntas** y tienen **autorizado acceso de solo lectura a todos los registros de la bóveda** (`0` botones de crear, editar, eliminar o importar).
- **PROHIBIDO** a futuras IAs restringir, filtrar u ocultar registros entre clínicas sin orden expresa del dueño.

### Regla de UI y Módulos Prohibidos
- **PROHIBIDO** cambiar la arquitectura o UI de `reportes.html` o `login.html`.
- `login.html` debe mantenerse **minimalista** (sin imágenes de histopatología ni números CMP/RNE).
- **PROHIBIDO** reintroducir `Copiloto IA`, `Cámara Celular` o `Cortana`.
