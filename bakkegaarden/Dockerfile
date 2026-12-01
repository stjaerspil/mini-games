# Minispil: statiske filer bag nginx (BSD-2-Clause). Ingen database, ingen hemmeligheder.
# Bygges fra repoets rod, så shared/ kan komme med:  docker build -f bakkegaarden/Dockerfile .
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY shared/ /usr/share/nginx/html/shared/
COPY bakkegaarden/ /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8080/health || exit 1
