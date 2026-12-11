# Exposición de arte

Catálogo dividido en cinco secciones, con fondo animado GhostFibers, navegación
PillNav en superficie glass y fichas individuales generadas automáticamente.

## Desarrollo

```bash
npm install
npm run build
```

Después de compilar, abre `index.html`.

## Añadir o actualizar pinturas

Edita `src/data/paintings.json`. Cada colección define su `id`, título,
descripción, cantidad y color. Para personalizar una obra, agrega su número de
catálogo dentro de `overrides`:

```json
{
  "overrides": {
    "001": {
      "title": "Nombre de la obra",
      "subtitle": "Autor o técnica",
      "alt": "Descripción accesible",
      "image": "mi-pintura.jpg"
    }
  }
}
```

Coloca la imagen en `pinturas/` y ejecuta `npm run build`. El catálogo, sus
agrupaciones y las páginas `pinturas/001.html` a `pinturas/169.html` se generan
sin editar componentes manualmente.
