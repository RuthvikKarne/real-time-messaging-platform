package com.chatapp.model;

import com.chatapp.enums.MemberRole;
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
@Document(collection = "room_members")
@CompoundIndex(name = "room_user_idx", def = "{'roomId': 1, 'userId': 1}", unique = true)
public class RoomMember {

    @Id
    private String id;

    private String roomId;

    private String userId;

    private MemberRole role;

    private Instant joinedAt;

    @Builder.Default
    private boolean muted = false;

    @Builder.Default
    private boolean archived = false;
}
