# Usamos la imagen oficial de Node.js
FROM node:20-alpine

# Establecemos el directorio de trabajo
WORKDIR /app

# Copiamos los archivos de dependencias
COPY package*.json ./
COPY prisma ./prisma/

# Instalamos dependencias
RUN npm install

# Copiamos el resto del código
COPY . .

# Generamos el cliente de Prisma
RUN npx prisma generate

# Construimos la aplicación de Next.js
RUN npm run build

# Exponemos el puerto 3000
EXPOSE 3000

# Comando para iniciar la app
CMD ["npm", "start"]