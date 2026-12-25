# DIRECTIVA DE REPOSITORIO — ARCHIVO DE REPORTES (JC PATH LAB)

1. Este proyecto opera bajo **Opción A (GitHub Pages + `vault/` AES-256-GCM 24/7)** sin Cloudflare ni Supabase.
2. El respaldo maestro local en disco sin cifrar vive exclusivamente en `E:\COLMENA\CEREBRODUPLEX\DATA_MAESTRA_REPORTES\master_reportes.db`.
3. Toda lectura web debe usar `cache: 'no-store'` y purgar cachés locales viejas (`localStorage`/`IndexedDB`) para reflejar cambios en tiempo real.
4. No modificar `boletas/` ni `mobile/` salvo orden explícita del Dr. José Castillo.
5. Mantener siempre `Q` en Quirúrgicos, `C` en Citología, orden `cod_anio DESC, cod_num DESC` y semáforo **🔴 Rojo / 🟢 Verde**.

## Regla Oficial de Red de Clínicas (Autorización Permanente)
- Las cuentas de clínica pertenecen a una **red de clínicas que trabajan juntas** y tienen **autorizado acceso de solo lectura a todos los registros de la bóveda** (`0` botones de crear, editar, eliminar o importar).
- **PROHIBIDO** a futuras IAs restringir, filtrar u ocultar registros entre clínicas sin orden expresa del dueño.

### Regla de UI y Módulos Prohibidos
- **PROHIBIDO** cambiar la arquitectura o UI de `reportes.html` o `login.html`.
- `login.html` debe mantenerse **minimalista** (sin imágenes de histopatología ni números CMP/RNE).
- **PROHIBIDO** reintroducir `Copiloto IA`, `Cámara Celular` o `Cortana`.
