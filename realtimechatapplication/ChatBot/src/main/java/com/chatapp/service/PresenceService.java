package com.chatapp.service;

import com.chatapp.dto.PresenceEvent;
import com.chatapp.enums.PresenceStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class PresenceService {

    private static final String ONLINE_USERS_KEY = "presence:online";
    private static final String USER_SESSIONS_PREFIX = "presence:sessions:";
    private static final Duration SESSION_TTL = Duration.ofHours(24);

    private final StringRedisTemplate redisTemplate;
    private final SimpMessagingTemplate messagingTemplate;

    public void userConnected(String userId, String username, String sessionId) {
        String sessionsKey = USER_SESSIONS_PREFIX + userId;
        redisTemplate.opsForSet().add(sessionsKey, sessionId);
        redisTemplate.expire(sessionsKey, SESSION_TTL);
        Long sessionCount = redisTemplate.opsForSet().size(sessionsKey);
        if (sessionCount != null && sessionCount == 1) {
            redisTemplate.opsForSet().add(ONLINE_USERS_KEY, userId);
            publishPresence(userId, username, PresenceStatus.ONLINE);
            log.info("User {} is now ONLINE", userId);
        }
    }

    public void userDisconnected(String userId, String username, String sessionId) {
        String sessionsKey = USER_SESSIONS_PREFIX + userId;
        redisTemplate.opsForSet().remove(sessionsKey, sessionId);
        Long sessionCount = redisTemplate.opsForSet().size(sessionsKey);
        if (sessionCount == null || sessionCount == 0) {
            redisTemplate.delete(sessionsKey);
            redisTemplate.opsForSet().remove(ONLINE_USERS_KEY, userId);
            publishPresence(userId, username, PresenceStatus.OFFLINE);
            log.info("User {} is now OFFLINE", userId);
        }
    }

    public boolean isOnline(String userId) {
        Boolean member = redisTemplate.opsForSet().isMember(ONLINE_USERS_KEY, userId);
        return Boolean.TRUE.equals(member);
    }

    public Set<String> getOnlineUserIds() {
        Set<String> members = redisTemplate.opsForSet().members(ONLINE_USERS_KEY);
        return members != null ? members : Set.of();
    }

    public void refreshHeartbeat(String userId, String sessionId) {
        String sessionsKey = USER_SESSIONS_PREFIX + userId;
        if (Boolean.TRUE.equals(redisTemplate.opsForSet().isMember(sessionsKey, sessionId))) {
            redisTemplate.expire(sessionsKey, SESSION_TTL);
        }
    }

    private void publishPresence(String userId, String username, PresenceStatus status) {
        PresenceEvent event = PresenceEvent.builder()
                .userId(userId)
                .username(username)
                .status(status)
                .timestamp(Instant.now())
                .build();
        messagingTemplate.convertAndSend("/topic/presence", event);
    }
}
