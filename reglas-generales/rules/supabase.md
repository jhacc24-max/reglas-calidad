---
paths:
  - "supabase/**"
  - "**/*.sql"
  - "**/migrations/**"
---
# Base de datos (carga solo al tocar Supabase o SQL)
- Toda tabla nueva va primero en `docs-base/05-BACKEND-SCHEMA.md` y luego como migración con RLS activo y políticas probadas.
- Trabaja contra el proyecto de Supabase de PRUEBAS, separado del real; nunca contra producción ni datos reales de clientes. Si no hay proyecto de pruebas, propón crearlo antes de seguir.
- Tengo proyectos repartidos en varias cuentas de Supabase (dos por cuenta): confirma la cuenta y el proyecto antes de conectar.
- Nunca pongas la clave secreta (service_role) en el navegador ni en el repo; solo en el servidor o en secretos.
- Migraciones con nombre de fecha y hora posterior a las existentes. Nada que borre datos sin mi sí.
