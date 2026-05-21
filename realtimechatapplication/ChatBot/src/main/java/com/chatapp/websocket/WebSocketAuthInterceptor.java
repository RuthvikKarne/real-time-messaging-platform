package com.chatapp.websocket;

import com.chatapp.security.CustomUserDetailsService;
import com.chatapp.security.JwtUtil;
import com.chatapp.security.SecurityUserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }

        if (accessor.getCommand() == StompCommand.CONNECT) {
            String token = resolveToken(accessor);
            if (token == null || !jwtUtil.isTokenValid(token)) {
                log.warn("WebSocket CONNECT rejected: invalid or missing token");
                throw new IllegalArgumentException("Invalid or missing JWT token");
            }

            String userId = jwtUtil.extractUserId(token);
            SecurityUserPrincipal principal = (SecurityUserPrincipal) userDetailsService.loadUserById(userId);
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()) {
                        @Override
                        public String getName() {
                            return userId;
                        }
                    };
            accessor.setUser(authentication);
            accessor.setLogin(userId);
            SecurityContextHolder.getContext().setAuthentication(authentication);
            log.debug("WebSocket authenticated user {}", userId);
        } else if (accessor.getUser() instanceof UsernamePasswordAuthenticationToken authentication) {
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        return message;
    }

    private String resolveToken(StompHeaderAccessor accessor) {
        List<String> authHeaders = accessor.getNativeHeader("Authorization");
        if (authHeaders != null && !authHeaders.isEmpty()) {
            String header = authHeaders.getFirst();
            if (header.startsWith("Bearer ")) {
                return header.substring(7);
            }
        }
        if (accessor.getSessionAttributes() != null) {
            Object token = accessor.getSessionAttributes().get("token");
            if (token instanceof String s && !s.isBlank()) {
                return s;
            }
        }
        List<String> tokenHeaders = accessor.getNativeHeader("token");
        if (tokenHeaders != null && !tokenHeaders.isEmpty()) {
            return tokenHeaders.getFirst();
        }
        return null;
    }
}
