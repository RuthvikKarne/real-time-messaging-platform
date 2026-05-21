# Monolith — Real-Time Messaging Backend

Production-grade Spring Boot 3 backend for real-time chat (React + STOMP client compatible).

## Stack

- Java 21, Spring Boot 3.4, Spring Security (JWT), WebSocket/STOMP
- MongoDB, Redis (Lettuce, SSL-ready for Aiven)
- Docker Compose for local development

## Quick Start

```bash
# Copy environment template
cp .env.example .env

# Start MongoDB + Redis
docker compose up -d mongodb redis

# Run from project root (loads .env automatically via spring.config.import)
./mvnw spring-boot:run
```

**IntelliJ:** Run `ChatBotApplication` with working directory = project root (`ChatBot`). The app loads `.env` from the project root automatically.

## API Overview

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/rooms` | List user's rooms |
| POST | `/api/rooms` | Create group/direct room |
| POST | `/api/rooms/{id}/join` | Join group |
| GET | `/api/rooms/{id}/messages` | Paginated messages |
| GET | `/api/users/search?q=` | Search users |
| POST | `/api/rooms/{id}/media` | Upload file |

## WebSocket (STOMP)

- Endpoint: `http://localhost:8080/ws?token=JWT_TOKEN` (SockJS supported)
- Subscribe: `/topic/room/{roomId}`, `/queue/messages`, `/topic/presence`
- Send: `/app/chat.send`, `/app/chat.private`, `/app/typing`

## Environment Variables

See `.env.example` for `MONGODB_URI`, `REDIS_*`, `JWT_SECRET`, `MEDIA_UPLOAD_DIR`.

For Aiven Redis with SSL, set `REDIS_SSL_ENABLED=true`.
