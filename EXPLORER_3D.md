# FARO VOYAGER — Explorer 3D

## Modos

- **Explorar (por defecto):** escena WebGL interactiva. Arrastra con ratón o un dedo para orbitar; usa la rueda o pinza de dos dedos para acercarte y alejarte. Selecciona **Voyager 1**, **Tierra** o **Sol** para cambiar el centro de observación.
- **Viaje guiado:** mantiene los cuatro actos originales, navegación, composición visual, distancia y el eco simbólico local.
- **Observatorio:** activa la experiencia de lectura de efemérides de NASA/JPL Horizons; la interfaz conserva la explicación de metodología y sus límites.

## Implementación

- React 19, Next.js 16, Three.js y `OrbitControls`, sin incorporar dependencias adicionales.
- El modelo NASA GLB conserva su carga existente y alternativa geométrica.
- Las distancias representadas visualmente son **artísticas y no están a escala**; las magnitudes consultadas de NASA/JPL son independientes.
- Animaciones reducidas cuando el sistema operativo solicita `prefers-reduced-motion`. Densidad estelar y pixel ratio ajustados según viewport.
- La versión anterior se conserva en la rama `archive/cinematic-v1-2026-11-22` (commit `29efeaad7f6ba2844bd2d06fe7e3999d4193d563`).

## Verificaciones antes de promover a producción

1. `npm ci && npm run typecheck && npm run build`.
2. Probar giro y zoom en ratón, pantalla táctil Android/iOS y cambios de enfoque.
3. Comprobar que el modo guiado mantiene la navegación y el formulario simbólico.
4. Confirmar recuperación visual si el modelo NASA GLB no carga.
5. Validar la distancia NASA/JPL en la interfaz y revisar WebGL en móvil.

## Despliegue

Generar una **preview Vercel** desde `main`; promover solo cuando la compilación y pruebas en navegador resulten satisfactorias. Dominio de producción: `faro-voyager.vercel.app`.
