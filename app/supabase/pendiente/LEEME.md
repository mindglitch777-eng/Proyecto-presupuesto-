# SQL pendiente de aplicar

Acá van los cambios de base que todavía **no** están en Supabase. Normalmente la sesión de la app los aplica directo con el conector de Supabase;
esta carpeta queda para cuando no hay conector.

- Nombre: `AAAAMMDD_que_hace.sql` (ej. `20261208_admin_extender_prueba.sql`).
- Cada archivo arranca con un comentario: qué cambia y por qué.
- `scripts/test-db.sh` también los prueba (después de las migraciones).
- Cuando se aplica: se mueve a `../migrations/` con el mismo nombre (prefijo de hora `000000`) y se tacha en `app/ESTADO.md`.
