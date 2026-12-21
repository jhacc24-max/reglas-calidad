---
markmap:
  colorFreezeLevel: 2
  initialExpandLevel: 2
---
# Vigía de tokens
## Siguiente paso
- ⏳ Instalar en "eye" tras el sábado 7 pm
## Hooks (avisos)
- ✅ Inicio: mide CLAUDE.md y skills
- ✅ Lecturas: frena node_modules y lockfiles
- ✅ Salidas grandes: consejo una vez
- ✅ Contexto 40% aviso, 60% compactar
- ✅ Compactar: qué conservar
- ✅ Fin: informe local diario
## Agentes y skill
- ✅ explorador (haiku, solo lectura)
- ✅ auditor-tokens (propone, no edita)
- ✅ skill auditoria-tokens (fork)
## Instalación
- ✅ Instalador global y por repo
- ✅ Respaldo de settings.json
- ✅ Convive con hook de calidad
- ✅ Subir a reglas-calidad (PR borrador) (19-dic)
- ⏳ Unir el PR a main
- ✅ Comando único: calidad + vigía (19-dic)
- ⏳ Probar en Windows "eye"
## Pruebas y seguridad
- ✅ 47 pruebas en Linux, con instalador real de calidad (19-dic)
- ✅ Settings válidos según esquema
- ✅ No guarda secretos ni .env
- ⏳ Prueba en sesión real de Claude Code
## Mejoras futuras
- ⏳ Afinar umbrales con informes reales
- ❓ Unir con lecciones de reglas-calidad

## Relaciones
- Inicio: mide CLAUDE.md y skills -> skill auditoria-tokens (fork) : alimenta
- Fin: informe local diario -> auditor-tokens (propone, no edita) : alimenta
- Unir el PR a main -> Instalar en "eye" tras el sábado 7 pm : bloquea
- Subir a reglas-calidad (PR borrador) -> Instalar en "eye" tras el sábado 7 pm : bloquea
- Probar en Windows "eye" -> Instalar en "eye" tras el sábado 7 pm : valida
- Convive con hook de calidad -> Instalador global y por repo : depende de
- Prueba en sesión real de Claude Code -> Afinar umbrales con informes reales : bloquea
- Salidas grandes: consejo una vez -> explorador (haiku, solo lectura) : usa
- No guarda secretos ni .env -> Hooks (avisos) : valida

## Resúmenes
- Inicio: mide CLAUDE.md y skills + Lecturas: frena node_modules y lockfiles + Salidas grandes: consejo una vez : 0 tokens si todo va bien
