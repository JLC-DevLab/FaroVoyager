# Faro Voyager

**Laboratorio v0.3 · Proyecto privado · No apto todavía para producción**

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

La generación de ecos utiliza almacenamiento de **laboratorio**, persistente solamente en un entorno local de una única instancia. En producción permanece deshabilitada por defecto. Requiere PostgreSQL y rate limiting distribuido antes de habilitar el envío público. El estado de la Deep Space Network aún no está integrado.

La vista ofrece una dirección artística basada en una consola espacial, pero necesita validación visual en navegador real. El parser y acceso HTTP a JPL deben validarse con datos oficiales antes de cualquier demostración pública.

## Documentación

- [Modelos científicos](docs/SCIENTIFIC-MODELS.md)
- [Lista de liberación](docs/RELEASE-CHECKLIST.md)

## Estado de pruebas

El laboratorio local anterior obtuvo 17/17 tests unitarios correctos. La versión publicada en este repositorio aún necesita ejecución de CI, instalación de dependencias y build para confirmar su equivalencia.
