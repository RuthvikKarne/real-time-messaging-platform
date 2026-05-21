package com.chatapp.websocket;

import com.chatapp.dto.MessageRequest;
import com.chatapp.dto.MessageResponse;
import com.chatapp.dto.PrivateMessageRequest;
import com.chatapp.security.PrincipalUtils;
import com.chatapp.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
@RequiredArgsConstructor
public class ChatStompController {

    private final MessageService messageService;

    @MessageMapping("/chat.send")
    public MessageResponse sendRoomMessage(@Valid @Payload MessageRequest request) {
        String senderId = PrincipalUtils.currentUserId();
        return messageService.sendRoomMessage(senderId, request);
    }

    @MessageMapping("/chat.private")
    public MessageResponse sendPrivateMessage(@Valid @Payload PrivateMessageRequest request) {
        String senderId = PrincipalUtils.currentUserId();
        return messageService.sendPrivateMessage(senderId, request);
    }

    @MessageMapping("/typing")
    public void typing(@Payload Map<String, Object> payload) {
        String senderId = PrincipalUtils.currentUserId();
        String roomId = (String) payload.get("roomId");
        boolean typing = Boolean.TRUE.equals(payload.get("typing"));
        messageService.publishTyping(senderId, roomId, typing);
    }
}
