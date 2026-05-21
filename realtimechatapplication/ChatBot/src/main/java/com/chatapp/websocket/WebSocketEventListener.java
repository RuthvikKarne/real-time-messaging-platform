package com.chatapp.websocket;

import com.chatapp.security.SecurityUserPrincipal;
import com.chatapp.service.PresenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketEventListener {

    private final PresenceService presenceService;

    @EventListener
    public void handleWebSocketConnectListener(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal user = accessor.getUser();
        if (user instanceof org.springframework.security.authentication.UsernamePasswordAuthenticationToken auth
                && auth.getPrincipal() instanceof SecurityUserPrincipal principal) {
            String sessionId = accessor.getSessionId();
            presenceService.userConnected(principal.getId(), principal.getUsername(), sessionId);
            log.info("WebSocket session connected: user={}, session={}", principal.getId(), sessionId);
        }
    }

    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal user = accessor.getUser();
        if (user instanceof org.springframework.security.authentication.UsernamePasswordAuthenticationToken auth
                && auth.getPrincipal() instanceof SecurityUserPrincipal principal) {
            String sessionId = accessor.getSessionId();
            presenceService.userDisconnected(principal.getId(), principal.getUsername(), sessionId);
            log.info("WebSocket session disconnected: user={}, session={}", principal.getId(), sessionId);
        }
    }
}
