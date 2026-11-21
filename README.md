# Faro Voyager

Proyecto web de divulgación científica: seguimiento simbólico de ecos hacia Voyager 1, con datos de NASA/JPL, cálculos de propagación y recibos verificables.

## Estado

**Laboratorio v0.3 — no apto aún para producción.**

El código fuente completo se encuentra en el paquete `FaroVoyager-Laboratorio-v0.3.zip` generado durante el desarrollo. Este repositorio está siendo preparado para importar ese contenido. No se ha publicado aún una aplicación funcional ni validado la conexión HTTP real a NASA/JPL.

## Arquitectura prevista

- Next.js, React y TypeScript.
- API de efemérides de JPL Horizons desde servidor, con trazabilidad temporal.
- Motor de propagación y recibos SHA-256 / CRC-32.
- Persistencia PostgreSQL antes de la puesta en producción.

## Reglas del proyecto

1. Nunca presentar la simulación como una transmisión real.
2. Diferenciar las efemérides calculadas y la actividad observada de la DSN.
3. Mantener cálculos reproducibles, UTC y pruebas automatizadas.
4. No introducir claves, credenciales, datos personales o archivos temporales en el repositorio.
5. Usar ramas y pull requests para cambios relevantes.

## Próximos pasos

- Importar los archivos de código fuente de la versión de laboratorio.
- Compilar, ejecutar las pruebas y validar NASA/JPL desde una red disponible.
- Preparar la arquitectura de despliegue y base de datos de producción.
