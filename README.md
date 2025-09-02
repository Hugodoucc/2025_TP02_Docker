# TP02 – Introducción a Docker (2025)

## Objetivo
Levantar una app web (node.js + express) en dos entornos (QA y PROD) usando la misma imagen, con base de datos en contenedor y persistencia con volumenes.

## Ejecutar
docker compose up -d

## Endpoints:
curl http://localhost:9080/        # QA
curl http://localhost:9081/        # PROD
curl http://localhost:9080/db/records
curl http://localhost:9081/db/records
curl http://localhost:9080/health

## Bases de datos:
QA: localhost:5433, DB appqa, user postgres, pass postgres
PROD: localhost:5434, DB appprod, user postgres, pass postgres


## Contenedores y puertos
docker compose ps

## Persistencia (Volumenes):
docker volume ls | grep tp02-docker

## Imagenes publicas (Docker Hub)
hugodiazo/tp02-docker-app:dev
hugodiazo/tp02-docker-app:v1.0

Para subir imagenes:
docker login
docker push hugodiazo/tp02-docker-app:dev
docker tag  hugodiazo/tp02-docker-app:dev  hugodiazo/tp02-docker-app:v1.0
docker push hugodiazo/tp02-docker-app:v1.0