# XODOS Mecha Arena (demo privada v3)

Juego de pelea 2D en HTML5 con 8 luchadores (Mario, Luigi, Link, Samus, Mega Man, Fox, Mewtwo, Master Hand).
Los sprites son hojas hechas por fans de personajes de Nintendo: **uso privado, no publicar ni distribuir**.
Mantén este repositorio en **Privado** (Settings > Danger Zone > Change visibility).

## Controles
- J1: A/D mover, W saltar, F atacar. Menú: A/D cambia luchador, M modo 1P/2P, Enter juega.
- J2: flechas mover, ↑ saltar, / atacar. En 1 jugador el J2 es CPU.
- Móvil: botones en pantalla, menú táctil.

## Compilar el APK en GitHub
Cada push a `main` ejecuta Actions > "Build APK". Al terminar, descarga el APK (debug) en la sección *Artifacts*.
No se ha probado todavía en un teléfono real; si el workflow falla, copia el error del log.

## Cambiar animaciones
Los frames elegidos están en `www/characters.json` y `www/sprites/`. `tools/preview.png` muestra lo elegido.
`tools/slice.py` y `tools/build_assets.py` cortan las hojas originales (ajusta los números de frame y vuelve a ejecutar).
