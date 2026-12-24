# Poner al día otra PC (actualización del 2026-12-24)

Para una PC que ya tenía la suite andando. En una PC nueva, seguir `setup/prompt_instalacion.txt`.
Lo más fácil: abrir Claude Code en la carpeta del proyecto y decirle **"seguí setup/ACTUALIZAR_2026-12.md"**.

Los comandos van en PowerShell, desde la carpeta del proyecto, en este orden. Si uno falla, parar ahí.

1. **Revisar que no haya trabajo sin guardar.** Si `git status` lista archivos cambiados, guardarlos (commit) antes de seguir.
   ```powershell
   git status
   git pull
   ```
2. **Remotion 4.0.551**
   ```powershell
   npm ci
   ```
3. **Voces y alineación de subtítulos.** Sin este paso fallan las voces de Piper y las de Edge (Elena, Tomás).
   ```powershell
   C:/Videos/_herramientas/.venv/Scripts/python.exe -m pip install piper-tts==1.9.2 edge-tts==7.4.2 transformers==4.44.2
   C:/Videos/_herramientas/.venv/Scripts/python.exe -m pip check
   ```
4. **Whisper 1.9.6.** Sin este paso no anda la transcripción. La versión anterior queda en su carpeta.
   ```powershell
   node setup/herramientas/instalar-whisper.mjs
   ```
5. **Parakeet y BiRefNet** (~900 MB, opcionales y recomendados)
   ```powershell
   node setup/herramientas/bajar-modelos.mjs
   ```
6. **Comprobar.** Tiene que terminar en "Todo OK". Es normal que Earshot figure como no instalado.
   ```powershell
   node scripts/verificar-suite.mjs
   npm test
   ```

**Earshot** (buscar efectos por cómo suenan, ~2,5 GB) es opcional: pasos en `setup/all_requeriments.txt`. Sin él sigue andando `sfx buscar`.

## Primera prueba en la PC que tiene las entrevistas
Transcribir la misma entrevista de Volto con los dos motores y comparar. Whisper 1.9.6 y Parakeet todavía no se probaron con una entrevista real:
```powershell
node scripts/transcribir.mjs <entrevista> tmp/whisper.json --prompt "Volto, Odoo, Tango"
node scripts/transcribir.mjs <entrevista> tmp/parakeet.json --motor parakeet
```

## Si algo sale mal
La versión anterior es el commit `0ecffdb`: `git switch --detach 0ecffdb` y `npm ci`. Las voces de Piper siguen andando con el paquete nuevo; el Edge TTS viejo ya no funciona (Microsoft lo rechaza). Para volver: `git switch main` y `npm ci`.

## Revisar a fines de febrero de 2027
Mirar en `public/biblioteca/REGISTRO-audio.json` y `REGISTRO-imagenes.json` si se usaron Openverse y Earshot. Lo que nadie haya usado, se saca. Si Whisper 1.9.6 anduvo bien con entrevistas reales, borrar `C:/Videos/_herramientas/whisper.cpp/` (la 1.9.2).
