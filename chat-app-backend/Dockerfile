FROM eclipse-temurin:17-jdk-alpine

# Set working directory
WORKDIR /app

# Copy jar into container
COPY target/chat-app-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

# JVM optimized flags
ENTRYPOINT ["java","-jar","/app/app.jar"]