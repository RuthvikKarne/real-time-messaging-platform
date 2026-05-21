package com.chatapp.dto;

import com.chatapp.enums.RoomType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomResponse {

    private String id;
    private RoomType type;
    private String name;
    private String description;
    private String avatar;
    private String createdBy;
    private Instant createdAt;
    private boolean adminsOnlyMessaging;
    private boolean adminsOnlyEditing;
    private List<MemberSummary> members;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MemberSummary {
        private String userId;
        private String username;
        private String role;
        private boolean muted;
    }
}
