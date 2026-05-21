package com.chatapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "media")
@CompoundIndex(name = "room_uploaded_idx", def = "{'roomId': 1, 'uploadedAt': -1}")
public class Media {

    @Id
    private String id;

    private String uploaderId;

    private String roomId;

    private String url;

    private String mimeType;

    private long size;

    private Instant uploadedAt;
}
