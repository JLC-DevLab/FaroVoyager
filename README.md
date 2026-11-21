# Faro Voyager

**Laboratorio v0.4 · Proyecto privado · No apto todavía para producción**

Una experiencia web de divulgación espacial: mensajes simbólicos con recibos de integridad, seguimiento teórico a velocidad de la luz y observación de la distancia aparente de Voyager 1 a partir de NASA/JPL Horizons.

**No transmite ni recibe señales reales. No está afiliado a NASA/JPL/DSN.**

## Tecnología

- Next.js 16 + React 19 + TypeScript.
- Cliente NASA/JPL Horizons en servidor, con errores explícitos si no está disponible.
- CRC-32 y SHA-256 sobre documento canónico.
- Motor de intercepción lineal independiente del modelo simplificado de recibos.
- API /api/voyager, /api/echoes, /api/echoes/[id], /api/verify.

## Ejecutar

```bash
npm install
npm test
npm run typecheck
npm run dev
```

Abrir http://localhost:3000. No hay despliegue público todavía.

## Restricciones

La pantalla pública incluye un **modo de laboratorio en navegador**: genera un eco simbólico, calcula su SHA-256 mediante Web Crypto, permite descargar el recibo y guarda el estado en localStorage del dispositivo. No se registran mensajes en el servidor y los enlaces no funcionan en otros dispositivos. La API de ecos en servidor permanece deshabilitada por defecto en Vercel. Requiere PostgreSQL y rate limiting distribuido antes de habilitar el envío público. El estado de la Deep Space Network aún no está integrado. Para registrar ecos compartibles y públicos necesitamos PostgreSQL/Supabase, límites de envío distribuidos y moderación.

La vista ofrece una dirección artística basada en una consola espacial, pero necesita validación visual en navegador real. El parser y acceso HTTP a JPL deben validarse con datos oficiales antes de cualquier demostración pública.

## Documentación

- [Modelos científicos](docs/SCIENTIFIC-MODELS.md)
- [Lista de liberación](docs/RELEASE-CHECKLIST.md)

## Estado de pruebas

El laboratorio local anterior obtuvo 17/17 tests unitarios correctos. La versión publicada en este repositorio aún necesita ejecución de CI, instalación de dependencias y build para confirmar su equivalencia.
