---
name: auditoria-tokens
description: Revisa el gasto de tokens del proyecto actual (CLAUDE.md, reglas, skills, agentes e informes del vigía) y propone mejoras sin bajar la calidad.
when_to_use: Cuando el usuario pida auditar o reducir tokens, o el vigía lo sugiera.
context: fork
agent: auditor-tokens
disable-model-invocation: false
---
Haz la auditoría de tokens del proyecto en la carpeta actual siguiendo tus pasos de auditor-tokens.
Devuelve solo la lista priorizada de cambios propuestos; no edites nada.
Si el usuario dio un foco ($ARGUMENTS), empieza por ahí.
