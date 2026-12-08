# SQL pendiente de aplicar

Acá van los cambios de base que todavía **no** están en Supabase. No los aplica la sesión de código:
los aplica el chat de Claude que tiene el conector de Supabase.

- Nombre: `AAAAMMDD_que_hace.sql` (ej. `20261208_admin_extender_prueba.sql`).
- Cada archivo arranca con un comentario: qué cambia y por qué.
- `scripts/test-db.sh` también los prueba (después de las migraciones).
- Cuando se aplica: se mueve a `../migrations/` con el mismo nombre (prefijo de hora `000000`) y se tacha en `app/ESTADO.md`.
