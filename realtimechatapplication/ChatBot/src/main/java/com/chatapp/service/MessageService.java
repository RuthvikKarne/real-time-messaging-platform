package com.chatapp.service;

import com.chatapp.dto.CreateRoomRequest;
import com.chatapp.dto.EditMessageRequest;
import com.chatapp.dto.MessageRequest;
import com.chatapp.dto.MessageResponse;
import com.chatapp.dto.PrivateMessageRequest;
import com.chatapp.dto.TypingEvent;
import com.chatapp.enums.MessageType;
import com.chatapp.enums.ReceiptStatus;
import com.chatapp.enums.RoomType;
import com.chatapp.exception.BadRequestException;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.model.ChatRoom;
import com.chatapp.model.Message;
import com.chatapp.model.MessageReceipt;
import com.chatapp.model.User;
import com.chatapp.repository.MessageReceiptRepository;
import com.chatapp.repository.MessageRepository;
import com.chatapp.repository.RoomMemberRepository;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final MessageReceiptRepository messageReceiptRepository;
    private final UserRepository userRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final PermissionService permissionService;
    private final RoomService roomService;
    private final SimpMessagingTemplate messagingTemplate;

    public MessageResponse sendRoomMessage(String senderId, MessageRequest request) {
        permissionService.requireCanSendMessage(request.getRoomId(), senderId);
        validateMessageContent(request.getType(), request.getContent(), request.getMediaUrl());

        Message message = Message.builder()
                .roomId(request.getRoomId())
                .senderId(senderId)
                .content(request.getContent())
                .type(request.getType())
                .mediaUrl(request.getMediaUrl())
                .replyToMessageId(request.getReplyToMessageId())
                .build();
        message = messageRepository.save(message);
        createReceiptsForRoomMembers(message);

        MessageResponse response = toResponse(message);
        messagingTemplate.convertAndSend("/topic/room/" + message.getRoomId(), response);
        log.info("Message {} sent to room {}", message.getId(), message.getRoomId());
        return response;
    }

    public MessageResponse sendPrivateMessage(String senderId, PrivateMessageRequest request) {
        ChatRoom directRoom = resolveOrCreateDirectRoom(senderId, request.getRecipientUserId());
        MessageRequest roomRequest = new MessageRequest();
        roomRequest.setRoomId(directRoom.getId());
        roomRequest.setContent(request.getContent());
        roomRequest.setType(request.getType());
        roomRequest.setMediaUrl(request.getMediaUrl());
        roomRequest.setReplyToMessageId(request.getReplyToMessageId());

        MessageResponse response = sendRoomMessage(senderId, roomRequest);
        messagingTemplate.convertAndSendToUser(
                request.getRecipientUserId(),
                "/queue/messages",
                response);
        return response;
    }

    public void publishTyping(String userId, String roomId, boolean typing) {
        permissionService.requireMembership(roomId, userId);
        User user = userRepository.findById(userId).orElseThrow();
        TypingEvent event = TypingEvent.builder()
                .roomId(roomId)
                .username(user.getUsername())
                .typing(typing)
                .build();
        messagingTemplate.convertAndSend("/topic/room/" + roomId + "/typing", event);
    }

    public Page<MessageResponse> getRoomMessages(String roomId, String userId, Pageable pageable) {
        permissionService.requireMembership(roomId, userId);
        return messageRepository.findByRoomIdAndDeletedFalseOrderByCreatedAtDesc(roomId, pageable)
                .map(this::toResponse);
    }

    public MessageResponse editMessage(String messageId, String userId, EditMessageRequest request) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        if (message.isDeleted()) {
            throw new BadRequestException("Cannot edit deleted message");
        }
        permissionService.requireCanEditMessage(message.getRoomId(), userId, message.getSenderId());
        message.setContent(request.getContent());
        message.setEdited(true);
        message = messageRepository.save(message);
        MessageResponse response = toResponse(message);
        messagingTemplate.convertAndSend("/topic/room/" + message.getRoomId(), response);
        return response;
    }

    public void softDeleteMessage(String messageId, String userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        if (!message.getSenderId().equals(userId)) {
            permissionService.requireAdmin(message.getRoomId(), userId);
        }
        message.setDeleted(true);
        message.setContent(null);
        messageRepository.save(message);
        MessageResponse response = toResponse(message);
        messagingTemplate.convertAndSend("/topic/room/" + message.getRoomId(), response);
    }

    public void markAsRead(String messageId, String userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        permissionService.requireMembership(message.getRoomId(), userId);
        MessageReceipt receipt = messageReceiptRepository.findByMessageIdAndUserId(messageId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Receipt not found"));
        receipt.setStatus(ReceiptStatus.READ);
        messageReceiptRepository.save(receipt);
    }

    public void updateReceiptStatus(String messageId, String userId, ReceiptStatus status) {
        MessageReceipt receipt = messageReceiptRepository.findByMessageIdAndUserId(messageId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Receipt not found"));
        receipt.setStatus(status);
        messageReceiptRepository.save(receipt);
    }

    private void createReceiptsForRoomMembers(Message message) {
        roomMemberRepository.findByRoomId(message.getRoomId()).forEach(member -> {
            ReceiptStatus status = member.getUserId().equals(message.getSenderId())
                    ? ReceiptStatus.SENT
                    : ReceiptStatus.DELIVERED;
            MessageReceipt receipt = MessageReceipt.builder()
                    .messageId(message.getId())
                    .userId(member.getUserId())
                    .status(status)
                    .updatedAt(Instant.now())
                    .build();
            messageReceiptRepository.save(receipt);
        });
    }

    private ChatRoom resolveOrCreateDirectRoom(String senderId, String recipientId) {
        CreateRoomRequest req = new CreateRoomRequest();
        req.setType(RoomType.DIRECT);
        req.setMemberUserIds(List.of(recipientId));
        var roomResponse = roomService.createRoom(senderId, req);
        return permissionService.requireRoom(roomResponse.getId());
    }

    private void validateMessageContent(MessageType type, String content, String mediaUrl) {
        if (type == MessageType.TEXT && (content == null || content.isBlank())) {
            throw new BadRequestException("Text messages require content");
        }
        if ((type == MessageType.IMAGE || type == MessageType.FILE) && (mediaUrl == null || mediaUrl.isBlank())) {
            throw new BadRequestException("Media messages require mediaUrl");
        }
    }

    public MessageResponse toResponse(Message message) {
        User sender = userRepository.findById(message.getSenderId()).orElse(null);
        Map<String, ReceiptStatus> receipts = messageReceiptRepository.findByMessageId(message.getId()).stream()
                .collect(Collectors.toMap(MessageReceipt::getUserId, MessageReceipt::getStatus, (a, b) -> b, HashMap::new));

        return MessageResponse.builder()
                .id(message.getId())
                .roomId(message.getRoomId())
                .senderId(message.getSenderId())
                .senderUsername(sender != null ? sender.getUsername() : null)
                .content(message.isDeleted() ? null : message.getContent())
                .type(message.getType())
                .mediaUrl(message.getMediaUrl())
                .replyToMessageId(message.getReplyToMessageId())
                .edited(message.isEdited())
                .deleted(message.isDeleted())
                .createdAt(message.getCreatedAt())
                .receipts(receipts)
                .build();
    }
}
