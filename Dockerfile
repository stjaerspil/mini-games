# Alle minispil i én container: statiske filer bag nginx (BSD-2-Clause). Ingen database, ingen hemmeligheder.
# Serveres på https://stjaerspillet.dk/spil/<spil>/ (se docs/spil-regler.md). Bygges fra repoets rod:  docker build .
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
# .dockerignore holder tests, værktøjer og dokumentation ude, så nye spilmapper kommer med af sig selv.
COPY . /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8080/health || exit 1
