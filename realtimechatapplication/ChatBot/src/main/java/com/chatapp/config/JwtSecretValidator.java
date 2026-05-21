package com.chatapp.config;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class JwtSecretValidator {

    private static final String DEV_PLACEHOLDER = "change-me-to-a-256-bit-secret-in-production-min-32-chars";

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @PostConstruct
    void validate() {
        if (jwtSecret == null || jwtSecret.getBytes().length < 32) {
            throw new IllegalStateException(
                    "JWT_SECRET must be at least 32 bytes for HS256. Set JWT_SECRET in .env or environment variables.");
        }
        if (DEV_PLACEHOLDER.equals(jwtSecret)) {
            log.warn("Using default JWT secret — set JWT_SECRET before deploying to production");
        }
    }
}
