# Arbolito ASCII 🎄

Un árbol de Navidad 3D dibujado con caracteres, en tu terminal. Sin dependencias.

![El arbolito en la terminal](captura.png)

## Verlo en la terminal

Necesitas Node 18 o más nuevo y una terminal con color de 24 bits.

```bash
curl -fsSL https://raw.githubusercontent.com/erigsml/arbolito-ascii/main/arbolito.mjs | node
```

Para que dure 20 segundos, agrega `- 20` al final. Mientras más pequeña la letra y más grande la ventana, mejor se ve.

| Control | Qué hace |
|---|---|
| Flechas o arrastrar | Girar el árbol |
| Espacio o clic | Cambiar las luces |
| `q` o Ctrl+C | Salir |

Los comandos de la cinta son solo texto: no se ejecuta ninguno.

## Verlo en el navegador

Descarga `index.html` y ábrelo. Necesita WebGL2.

## Créditos

La idea de que cada trazo siga el ángulo de la hoja viene de [living-ascii](https://github.com/yusen-dev/living-ascii). El código de este árbol está escrito desde cero.
