package com.chatapp.model;

import com.chatapp.enums.MessageType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "messages")
@CompoundIndex(name = "room_created_idx", def = "{'roomId': 1, 'createdAt': -1}")
public class Message {

    @Id
    private String id;

    private String roomId;

    private String senderId;

    private String content;

    private MessageType type;

    private String mediaUrl;

    private String replyToMessageId;

    @Builder.Default
    private boolean edited = false;

    @Builder.Default
    private boolean deleted = false;

    @CreatedDate
    private Instant createdAt;
}
