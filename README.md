# Arbolito ASCII 🎄

Un árbol de Navidad 3D dibujado con caracteres, en tu terminal. Sin dependencias.

![El arbolito en la terminal](captura.png)

## Verlo ya, sin instalar nada

```bash
curl miarbol-navidad.duckdns.org
```

Dura 40 segundos. Con la ventana más grande se ve mejor: agrega `/m` (120x35) o `/g` (180x50). El mismo enlace, abierto en el navegador, muestra la [versión web](https://miarbol-navidad.duckdns.org).

## Versión interactiva

Se adapta al tamaño de tu ventana y puedes girarlo. Necesitas Node 18 o más nuevo y una terminal con color de 24 bits.

```bash
curl -fsSL https://raw.githubusercontent.com/erigsml/arbolito-ascii/main/arbolito.mjs | node
```

Para que dure 20 segundos, agrega `- 20` al final.

| Control | Qué hace |
|---|---|
| Flechas o arrastrar | Girar el árbol |
| Espacio o clic | Cambiar las luces |
| `q` o Ctrl+C | Salir |

Los comandos de la cinta son solo texto: no se ejecuta ninguno.

## Servirlo tú mismo

```bash
node servidor.mjs --grabar   # genera los cuadros, una sola vez
node servidor.mjs            # escucha en 127.0.0.1:3850
```

Va detrás de un proxy que sobrescriba siempre `X-Real-IP`; en nginx: `proxy_set_header X-Real-IP $remote_addr;`. De eso depende el límite por persona.

## Créditos

La idea de que cada trazo siga el ángulo de la hoja viene de [living-ascii](https://github.com/yusen-dev/living-ascii). El código de este árbol está escrito desde cero.
