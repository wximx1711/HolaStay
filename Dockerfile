FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/tsconfig*.json frontend/vite.config.ts frontend/index.html ./
COPY frontend/public ./public
COPY frontend/src ./src
COPY scripts ./scripts
RUN test ! -f scripts/DEPLOYMENT_BLOCKED || (echo 'Local product workflows are incomplete' >&2; exit 1)
RUN test ! -f src/data/initialRooms.ts || (echo 'Legacy frontend must be removed before deployment' >&2; exit 1)
RUN npm run build

FROM eclipse-temurin:21-jdk-alpine AS backend-build
WORKDIR /backend
COPY backend/mvnw backend/pom.xml ./
COPY backend/.mvn ./.mvn
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline
COPY backend/src ./src
COPY --from=frontend-build /frontend/dist ./src/main/resources/static
RUN ./mvnw -B -DskipTests package

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S holastay && adduser -S holastay -G holastay
WORKDIR /app
COPY --from=backend-build /backend/target/holastay-0.1.0-SNAPSHOT.jar /app/app.jar
USER holastay
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=55 -XX:MaxMetaspaceSize=128m -XX:ActiveProcessorCount=2"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
