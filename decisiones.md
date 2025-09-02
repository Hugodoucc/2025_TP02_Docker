# TP02 – Decisiones Técnicas

## Eleccion de la aplicacion
Se eligio una app web en Node.js con Express porque:
- Es liviana y rapida de configurar.
- Permite exponer endpoints simples (`/`, `/health`, `/db/records`).
- Se integra fácilmente con Postgres.

## Eleccion de imagen base 
Se utilizo la imagen oficial node:20-alpine como base.  
- Es una imagen oficial (Node.js y Docker).  
- Permite instalar dependencias de manera sencilla con `npm install`.

## Eleccion de base de datos 
Se utilizo PostgreSQL (imagen oficial `postgres:16-alpine`).  
- Es una base de datos robusta y estandar.  
- La version alpine es más ligera y optimizada.  
- La integración entre Node.js y Postgres es directa usando librerías como `pg`.

## Estructura y justificación del Dockerfile
El `Dockerfile` sigue buenas prácticas:
1. FROM node:20-alpine → Imagen base ligera.  
2. RUN addgroup/adduser → Crea un usuario no root para seguridad.  
3. WORKDIR /app → Define directorio de trabajo.  
4. COPY package.json . → Copia dependencias primero para aprovechar la cache de Docker.  
5. RUN npm install --omit=dev → Instala dependencias de producción.  
6. COPY . . → Copia el código fuente.  
7. EXPOSE 3000 → Expone el puerto interno de la app.  
8. CMD ["node", "server.js"] → Comando de inicio.  

Esto asegura imágenes reproducibles, seguras y rápidas de construir.

## Estrategia de contenedores
- Se definieron **dos entornos**: QA y PROD, con `docker-compose.yml`
- Ambos usan la **misma imagen**, pero con variables de entorno diferentes.
- Cada entorno tiene su propia base de datos Postgres, aislada en su contenedor.
- QA en puerto `9080` con DB en `5433`.  
- PROD en puerto `9081` con DB en `5434`. 

## Persistencia
- Se configuraron volumenes (`tp02-docker_pgdata-qa` y `tp02-docker_pgdata-prod`) para que los datos de Postgres se conserven aunque los contenedores se reinicien o eliminen.

## Publicacion de imagenes
- Se creo una imagen base `hugodiazo/tp02-docker-app:dev`.
- Se taggeo la version estable como `hugodiazo/tp02-docker-app:v1.0`.
- Ambas imagenes fueron publicadas en Docker Hub para que puedan reutilizarse sin necesidad de reconstruir.

## Validacion
- Los contenedores fueron levantados correctamente con `docker compose up -d`.
- Se verificaron los endpoints de QA y PROD respondiendo de forma independiente.
- La persistencia se comprobó al reiniciar el contenedor y ver que los registros en la base seguían existiendo.

## Evidencia de funcionamiento

### Aplicación corriendo en ambos entornos
MacBook-Air-de-Hugo:2025_TP02_Docker hugodiazo$ curl http://localhost:9080/
{"app":"tp02-docker-app","env":"qa","port":"3000","db":true}
MacBook-Air-de-Hugo:2025_TP02_Docker hugodiazo$ curl http://localhost:9081/
{"app":"tp02-docker-app","env":"prod","port":"3000","db":true}

### Conexión exitosa a la base de datos
MacBook-Air-de-Hugo:2025_TP02_Docker hugodiazo$ curl http://localhost:9080/db/records
{"db":true,"count":3}
MacBook-Air-de-Hugo:2025_TP02_Docker hugodiazo$ curl http://localhost:9081/db/records
{"db":true,"count":2}

### Persistencia entre reinicios
docker compose restart app-qa
curl http://localhost:9080/db/records
{"db":true,"count":3}

## Problemas y soluciones
Conflicto de puertos (8080 ocupado) → Se resolvió asignando 9080 y 9081 para QA y PROD.
Daemon de Docker no corriendo → Se solucionó iniciando Docker Desktop.
Error al hacer push → Se solucionó con docker login antes de subir las imágenes.
