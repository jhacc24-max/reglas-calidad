# reglas-central

Lo que Claude aprendió de sus errores de código. Vive en el repo jhacc24-max/reglas-calidad y lo leen todos los proyectos:
- En la laptop: clon en `~/.claude/calidad/repo` (se actualiza solo una vez al día al abrir Claude Code).
- En la nube: copia dentro de cada repo en `.claude/calidad/reglas-central` (`node .claude/calidad/revisar.mjs --sincronizar`).

## Qué hay
- `reglas/*.yml`: reglas ast-grep activas. El hook las corre solo sobre el archivo editado.
- `pruebas/*.yml`: una prueba por regla (ejemplo bueno y malo). Se corren con `ast-grep test --skip-snapshot-tests`.
- `lecciones.md`: lo que no se puede volver regla (máximo 30 líneas). Se muestra al iniciar cada sesión.
- `ejemplos-propuestos/`: reglas sugeridas que todavía no se activan.

## Cómo se agrega algo (instrucciones para Claude)
1. El hook escribe `REPETIDO: "<regla>" salió N veces...` cuando un mismo error aparece 3 veces en 2 días o 2 proyectos.
2. Claude propone al usuario en UNA línea: qué regla o lección agregaría y por qué. No agrega nada sin su sí.
3. Si el usuario dice sí:
   - Si se puede detectar por la forma del código (JS/TS, HTML, CSS, Python, Java, Kotlin, Swift, Bash, YAML, JSON, C#): crear `reglas/<id>.yml` y `pruebas/<id>-prueba.yml`, correr `ast-grep test --skip-snapshot-tests` y que pase.
   - Si no (SQL, VBA, .bat, criterio o costumbre): agregar una línea a `lecciones.md`: `- [área] qué no hacer → qué hacer (fecha)`.
   - Commit y push a jhacc24-max/reglas-calidad (con el sí del usuario), y `--sincronizar` en los repos que lo usan en la nube.
4. Si el usuario dice no: agregar el id a `noProponer` en `~/.claude/calidad/config.json` para no volver a preguntar.
5. Las reglas de seguridad no van aquí: van a la skill seguridad-apps (punto 31, reglas Opengrep).

## Plantilla de regla
```yaml
id: nombre-corto
language: tsx            # tsx también cubre .ts y .js (ver sgconfig.yml)
severity: warning
message: "Qué está mal y qué hacer, en una línea."
note: "Por qué importa (opcional)."
rule:
  pattern: console.log($$$)
```
