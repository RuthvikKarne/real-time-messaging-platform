package com.chatapp.dto;

import com.chatapp.enums.MessageType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PrivateMessageRequest {

    @NotBlank
    private String recipientUserId;

    private String content;

    @NotNull
    private MessageType type;

    private String mediaUrl;

    private String replyToMessageId;
}
