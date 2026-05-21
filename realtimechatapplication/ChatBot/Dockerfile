FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY pom.xml mvnw .mvn ./
COPY .mvn .mvn
RUN chmod +x mvnw
COPY src ./src
RUN ./mvnw -q -DskipTests package

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S monolith && adduser -S monolith -G monolith
COPY --from=build /app/target/*.jar app.jar
RUN mkdir -p /app/uploads && chown -R monolith:monolith /app
USER monolith
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
