# YULISHOP

Tienda construida con React, TypeScript, Vite y Bun. Tailwind CSS está integrado como herramienta de estilos junto al sistema visual propio en `assets/css/styles.css`.

## Desarrollo

```bash
bun install
bun run dev
```

## Producción

```bash
bun run build
bun run preview
```

La compilación genera el sitio estático en `dist/`.

## Vercel

Vercel CLI ya está instalado en el equipo. Vincula el proyecto una vez con `vercel login` y `vercel link`; después usa:

```bash
bun run vercel:preview
bun run vercel:deploy
```

`vercel.json` define el comando de compilación, la carpeta de salida y la reescritura SPA. No se incluye `bun.lock` porque no se instalaron dependencias.

## Organización

- `src/components/layout`: cabecera y pie de página.
- `src/components/sections`: secciones de la página de inicio y catálogo.
- `src/components/ui`: piezas de interfaz reutilizables, como carrito y splash screen.
- `src/data`: productos de ejemplo.
- `src/types`: modelos TypeScript.
- `assets/css`: estilos globales y responsive.
