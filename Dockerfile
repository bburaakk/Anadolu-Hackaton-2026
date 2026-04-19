# Aşama 1: Node.js ile projeyi derleme (Build stage)
FROM node:20-alpine as build

# Çalışma dizinini ayarla
WORKDIR /app

# Bağımlılık dosyalarını kopyala
COPY package*.json ./

# Bağımlılıkları yükle
RUN npm install

# Projenin kaynak kodlarını kopyala
COPY . .

# Vite projesini derle (Production build)
RUN npm run build

# Aşama 2: Nginx ile statik dosyaları sunma (Production stage)
FROM nginx:alpine

# Nginx'in varsayılan konfigürasyon dosyasını React/Vite için uygun hale getiriyoruz
# (SPA routing için try_files şarttır, aksi halde sayfayı yenileyince 404 alırsınız)
RUN rm -rf /usr/share/nginx/html/*
COPY --from=build /app/dist /usr/share/nginx/html

# Cloud Run için Nginx'in port 8080'i dinlemesi gerekiyor
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 8080 portunu dışarı açıyoruz
EXPOSE 8080

# Nginx'i başlat
CMD ["nginx", "-g", "daemon off;"]