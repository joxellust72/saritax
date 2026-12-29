# Feliz Navidad mi Sarita ♡ — Nivel 1 V16

## Cambios
- Botón **Saltar nivel** en la barra superior: pide confirmación y lleva directo a la cabaña con las cinco estrellas encontradas. Puedes volver al bosque con “Volver afuera”.
- Al completar las cinco estrellas e interactuar con la puerta, aparece una escena interior de la cabaña con Sarita, Sansón, chimenea y un baúl interactivo.
- Al pulsar el baúl se muestra una rueda/halo de tres tesoros sobre el fondo difuminado.
- Los vales tienen formato de ticket perforado. Cada ticket contiene el pixel art y el texto completo.
- El libro “Tesoros de un hombre” tiene 10 páginas fijas, con una ilustración y texto en cada página.
- No se edita contenido desde el juego: los textos se cambian en `src/game.js` dentro de `const bookPages`; las imágenes se reemplazan en `assets/book-pages/`.
- La escena de la cabaña se ajusta al marco del juego en cualquier pantalla y, en el móvil, ocupa toda la ventana para que el baúl y los botones de vuelta sean siempre alcanzables.

## Cómo saltar el nivel
1. Pulsa **Saltar nivel** (⏭) arriba a la derecha, junto a la pausa.
2. Confirma con “Sí, ir a la cabaña”.
3. Sarita aparece dentro de la cabaña con 5/5 estrellas y el baúl listo para abrir.

## Personalizar el libro
1. Abre `src/game.js`.
2. Busca `const bookPages = [`.
3. Cambia `title` y `text` de cada página.
4. Para cambiar una imagen, reemplaza el PNG correspondiente en `assets/book-pages/` conservando el nombre:
   - `pagina-01.png` hasta `pagina-10.png`.
5. Mantén las imágenes en formato PNG para conservar el aspecto pixel art. Puedes usar fotos JPG/PNG convirtiéndolas a PNG y guardándolas con esos nombres.

## Ejecutar
Extrae el ZIP completo en una carpeta nueva y abre `index.html` con Live Server.

## Controles
PC: A/D o flechas para moverse, espacio/W para saltar, Shift para correr, E para interactuar, Esc para volver atrás o pausar.
Móvil: gira el teléfono horizontalmente y usa los controles táctiles.
