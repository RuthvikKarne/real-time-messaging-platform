package com.chatapp.dto;

import com.chatapp.enums.MessageType;
import com.chatapp.enums.ReceiptStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {

    private String id;
    private String roomId;
    private String senderId;
    private String senderUsername;
    private String content;
    private MessageType type;
    private String mediaUrl;
    private String replyToMessageId;
    private boolean edited;
    private boolean deleted;
    private Instant createdAt;
    private Map<String, ReceiptStatus> receipts;
}
