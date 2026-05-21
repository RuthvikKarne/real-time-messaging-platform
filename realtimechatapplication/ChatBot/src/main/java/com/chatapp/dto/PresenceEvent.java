package com.chatapp.dto;

import com.chatapp.enums.PresenceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PresenceEvent {

    private String userId;
    private String username;
    private PresenceStatus status;
    private Instant timestamp;
}
