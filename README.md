# Michis 1521

Aventura point & click en 3D para navegador y móvil. Los franceses asedian Logroño en junio de 1521 y solo queda un héroe disponible: Michu, un gato que ya se estaba yendo.

![Rúa Vieja](capturas/1-rua-vieja.png)
![Conversación](capturas/2-conversacion.png)
![La sombra](capturas/5-sombra.png)

Cinco capítulos, doce escenarios, objetos que se combinan, 12 michis escondidos, tres finales y una portada de periódico para compartir.

## Jugar

- `npm install` y `npm run jugar`: abre la dirección que sale en la consola. Desde el móvil, en la misma red, vale la dirección «Network».
- `npm run construir`: deja en `dist/` la web lista para subir a cualquier servidor o carpeta.

Toca el suelo para andar y cualquier cosa para actuar; «Ver todo» enseña dónde se puede tocar. Un objeto de la mochila se toca una vez para usarlo o juntarlo con otro, y dos para oír qué opina Michu. Con teclado, los números eligen respuesta y Escape abre la pausa.

## Por dentro

- `src/datos/historia.js`: toda la historia, los objetos y las pistas.
- `src/logica/`: motor de la aventura y caminos, sin 3D.
- `src/vista/`: escenarios, gatos, cámara y entintado.
- `src/ui/`, `src/sonido.js`: portada del periódico, estilos y sonido (música y ambientes en `public/sonidos`).
- `npm run pruebas`: juega la historia por código y comprueba que nunca te quedas atascado.
- `pruebas/navegador.js`: robot que juega la partida entera pulsando los botones reales.
- `arte/empaqueta.py`: cómo se hizo `kit.glb` con los packs originales.

Licencias de modelos y letras, en `LICENCIAS.txt`.
