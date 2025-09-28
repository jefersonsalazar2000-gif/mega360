# MEGA STORE 360

Tienda estática para Amazon Afiliados con:
- Catálogo responsive que luce igual en móvil y escritorio.
- Búsqueda y filtro por categoría.
- Panel **admin.html** para agregar/editar/eliminar productos, subir imágenes (base64) y guardar tu **tag de afiliado**.
- Botón de YouTube configurable.
- Exportar/Importar `products.json` para publicar en GitHub Pages o Netlify.

## Uso rápido
1. Abre `admin.html` en tu navegador.
2. En Configuración, pon tu **Etiqueta de Afiliado** (ej: `kaninosabioan-20`) y tu URL de YouTube. `Guardar`.
3. En Productos, usa **Agregar producto** y **Imagen** para subir fotos (se guardan en tu navegador).
4. Usa **Exportar JSON** y reemplaza el archivo `products.json` del repositorio. Sube/Deploy.
5. `index.html` mostrará el catálogo con tus enlaces incluyendo `?tag=TU_TAG`.

> Nota: GitHub Pages/Netlify no permiten modificar archivos del servidor desde el navegador. Por eso el panel guarda en **LocalStorage** y te permite **Exportar** el catálogo para publicar.