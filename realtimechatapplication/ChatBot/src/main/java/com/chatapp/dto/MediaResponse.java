package com.chatapp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MediaResponse {

    private String id;
    private String uploaderId;
    private String roomId;
    private String url;
    private String mimeType;
    private long size;
    private Instant uploadedAt;
}
