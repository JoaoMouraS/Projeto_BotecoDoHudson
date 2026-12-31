# Imagem única: site (React) + API (Spring) no MESMO endereço.
# Necessário para o cookie de login (HttpOnly, SameSite=Strict) e para os links
# de convite funcionarem em qualquer celular. Segredos entram como variáveis de
# ambiente na hospedagem — nunca dentro da imagem (ver .dockerignore).

# 1) Site
FROM node:22-alpine AS site
WORKDIR /site
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2) API com o site embutido em /static
FROM eclipse-temurin:25-jdk AS api
WORKDIR /api
COPY backend/api/mvnw backend/api/pom.xml ./
COPY backend/api/.mvn .mvn
RUN ./mvnw -q -B dependency:go-offline
COPY backend/api/src ./src
COPY --from=site /site/dist ./src/main/resources/static
RUN ./mvnw -q -B -DskipTests package && cp target/api-*.jar /app.jar

# 3) Execução (só JRE, usuário sem privilégios)
FROM eclipse-temurin:25-jre
RUN useradd --system --uid 1001 boteco
WORKDIR /app
COPY --from=api /app.jar ./app.jar
RUN java -Djarmode=tools -jar app.jar extract --destination x && mv x/* . && rmdir x

# Ajustado para 512 MB e pouco processador (plano grátis do Render): até 256 MB para os
# objetos do Java, o resto para o próprio Java; compilação simples, que liga mais rápido.
# A memória é fixa (e não em %) porque o cache abaixo só abre com o mesmo tamanho.
ENV OPCOES="-Xms64m -Xmx256m -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k"

# Cache de partida: o Java grava aqui as classes já preparadas e liga bem mais rápido.
# Liga a API uma vez, sem banco e sem segredos (os valores abaixo são de mentira).
RUN DB_URL=jdbc:postgresql://localhost:1/x DB_USER=x DB_PASSWORD=x \
    JWT_SECRET=valor-falso-usado-so-na-montagem-da-imagem \
    java -XX:AOTCacheOutput=/app/app.aot -Xlog:aot=error $OPCOES \
    -Dspring.context.exit=onRefresh -Dspring.flyway.enabled=false \
    -Dspring.jpa.hibernate.ddl-auto=none \
    -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
    -Dspring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect \
    -jar app.jar

USER boteco
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java -XX:AOTCache=/app/app.aot $OPCOES -jar /app/app.jar"]
