package com.chatapp.controller;

import com.chatapp.dto.EditMessageRequest;
import com.chatapp.dto.MessageResponse;
import com.chatapp.dto.ReadReceiptRequest;
import com.chatapp.security.PrincipalUtils;
import com.chatapp.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @GetMapping("/rooms/{roomId}/messages")
    public Page<MessageResponse> getRoomMessages(
            @PathVariable String roomId,
            @PageableDefault(size = 50) Pageable pageable) {
        return messageService.getRoomMessages(roomId, PrincipalUtils.currentUserId(), pageable);
    }

    @PutMapping("/messages/{id}")
    public MessageResponse editMessage(
            @PathVariable String id,
            @Valid @RequestBody EditMessageRequest request) {
        return messageService.editMessage(id, PrincipalUtils.currentUserId(), request);
    }

    @DeleteMapping("/messages/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMessage(@PathVariable String id) {
        messageService.softDeleteMessage(id, PrincipalUtils.currentUserId());
    }

    @PostMapping("/messages/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@Valid @RequestBody ReadReceiptRequest request) {
        messageService.markAsRead(request.getMessageId(), PrincipalUtils.currentUserId());
    }
}
