# Imagen base mínima
FROM node:20-alpine

# Crear usuario no-root (seguridad)
RUN addgroup -S app && adduser -S app -G app

# Carpeta de trabajo
WORKDIR /app

# Solo dependencias primero (mejor cache)
COPY package.json .
RUN npm install --omit=dev --no-audit --no-fund

# Copiar el resto
COPY . .

# Exponer puerto interno
EXPOSE 3000

# Healthcheck simple contra /health
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "http=require('http');http.get('http://localhost:3000/health',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

# Usar usuario no-root
USER app

# Comando por defecto
CMD ["node", "server.js"]