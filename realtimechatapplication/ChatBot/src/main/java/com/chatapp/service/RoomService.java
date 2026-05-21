package com.chatapp.service;

import com.chatapp.dto.AddMemberRequest;
import com.chatapp.dto.CreateRoomRequest;
import com.chatapp.dto.RoomResponse;
import com.chatapp.dto.UpdateRoomSettingsRequest;
import com.chatapp.enums.MemberRole;
import com.chatapp.enums.RoomType;
import com.chatapp.exception.BadRequestException;
import com.chatapp.exception.ConflictException;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.model.ChatRoom;
import com.chatapp.model.RoomMember;
import com.chatapp.model.User;
import com.chatapp.repository.ChatRoomRepository;
import com.chatapp.repository.RoomMemberRepository;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class RoomService {

    private final ChatRoomRepository chatRoomRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final UserRepository userRepository;
    private final PermissionService permissionService;

    public RoomResponse createRoom(String creatorId, CreateRoomRequest request) {
        if (request.getType() == RoomType.DIRECT) {
            return createDirectRoom(creatorId, request);
        }
        return createGroupRoom(creatorId, request);
    }

    private RoomResponse createGroupRoom(String creatorId, CreateRoomRequest request) {
        ChatRoom room = ChatRoom.builder()
                .type(RoomType.GROUP)
                .name(request.getName())
                .description(request.getDescription())
                .createdBy(creatorId)
                .build();
        room = chatRoomRepository.save(room);

        addMember(room.getId(), creatorId, MemberRole.OWNER);
        if (request.getMemberUserIds() != null) {
            for (String memberId : request.getMemberUserIds()) {
                if (!memberId.equals(creatorId)) {
                    addMember(room.getId(), memberId, MemberRole.MEMBER);
                }
            }
        }
        log.info("Group room {} created by {}", room.getId(), creatorId);
        return toResponse(room, creatorId);
    }

    private RoomResponse createDirectRoom(String creatorId, CreateRoomRequest request) {
        if (request.getMemberUserIds() == null || request.getMemberUserIds().size() != 1) {
            throw new BadRequestException("Direct room requires exactly one other member");
        }
        String otherUserId = request.getMemberUserIds().getFirst();
        Optional<ChatRoom> existing = findExistingDirectRoom(creatorId, otherUserId);
        if (existing.isPresent()) {
            return toResponse(existing.get(), creatorId);
        }

        User other = userRepository.findById(otherUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ChatRoom room = ChatRoom.builder()
                .type(RoomType.DIRECT)
                .name(other.getUsername())
                .createdBy(creatorId)
                .build();
        room = chatRoomRepository.save(room);
        addMember(room.getId(), creatorId, MemberRole.OWNER);
        addMember(room.getId(), otherUserId, MemberRole.MEMBER);
        return toResponse(room, creatorId);
    }

    private Optional<ChatRoom> findExistingDirectRoom(String userA, String userB) {
        List<RoomMember> membershipsA = roomMemberRepository.findByUserId(userA);
        for (RoomMember membership : membershipsA) {
            ChatRoom room = chatRoomRepository.findById(membership.getRoomId()).orElse(null);
            if (room == null || room.getType() != RoomType.DIRECT) {
                continue;
            }
            if (roomMemberRepository.existsByRoomIdAndUserId(room.getId(), userB)) {
                return Optional.of(room);
            }
        }
        return Optional.empty();
    }

    public List<RoomResponse> listRoomsForUser(String userId) {
        return roomMemberRepository.findByUserId(userId).stream()
                .map(m -> chatRoomRepository.findById(m.getRoomId()).orElse(null))
                .filter(room -> room != null)
                .map(room -> toResponse(room, userId))
                .toList();
    }

    public RoomResponse getRoom(String roomId, String userId) {
        permissionService.requireMembership(roomId, userId);
        ChatRoom room = permissionService.requireRoom(roomId);
        return toResponse(room, userId);
    }

    public RoomResponse joinRoom(String roomId, String userId) {
        ChatRoom room = permissionService.requireRoom(roomId);
        if (room.getType() == RoomType.DIRECT) {
            throw new BadRequestException("Cannot join a direct room");
        }
        if (roomMemberRepository.existsByRoomIdAndUserId(roomId, userId)) {
            throw new ConflictException("Already a member");
        }
        addMember(roomId, userId, MemberRole.MEMBER);
        return toResponse(room, userId);
    }

    public void addMemberToRoom(String roomId, String actorId, AddMemberRequest request) {
        permissionService.requireAdmin(roomId, actorId);
        if (roomMemberRepository.existsByRoomIdAndUserId(roomId, request.getUserId())) {
            throw new ConflictException("User already in room");
        }
        MemberRole role = request.getRole() != null ? request.getRole() : MemberRole.MEMBER;
        if (role == MemberRole.OWNER) {
            throw new BadRequestException("Cannot assign OWNER via add member");
        }
        addMember(roomId, request.getUserId(), role);
    }

    public void removeMember(String roomId, String actorId, String targetUserId) {
        permissionService.requireAdmin(roomId, actorId);
        RoomMember target = roomMemberRepository.findByRoomIdAndUserId(roomId, targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        if (target.getRole() == MemberRole.OWNER) {
            throw new BadRequestException("Cannot remove room owner");
        }
        roomMemberRepository.deleteByRoomIdAndUserId(roomId, targetUserId);
    }

    public void updateSettings(String roomId, String actorId, UpdateRoomSettingsRequest request) {
        permissionService.requireAdmin(roomId, actorId);
        ChatRoom room = permissionService.requireRoom(roomId);
        if (request.getAdminsOnlyMessaging() != null) {
            room.setAdminsOnlyMessaging(request.getAdminsOnlyMessaging());
        }
        if (request.getAdminsOnlyEditing() != null) {
            room.setAdminsOnlyEditing(request.getAdminsOnlyEditing());
        }
        chatRoomRepository.save(room);
    }

    public List<RoomResponse.MemberSummary> searchMembers(String roomId, String userId, String query) {
        permissionService.requireMembership(roomId, userId);
        return roomMemberRepository.findByRoomId(roomId).stream()
                .map(member -> userRepository.findById(member.getUserId()).orElse(null))
                .filter(user -> user != null && user.getUsername().toLowerCase().contains(query.toLowerCase()))
                .map(user -> {
                    RoomMember member = roomMemberRepository.findByRoomIdAndUserId(roomId, user.getId()).orElseThrow();
                    return RoomResponse.MemberSummary.builder()
                            .userId(user.getId())
                            .username(user.getUsername())
                            .role(member.getRole().name())
                            .muted(member.isMuted())
                            .build();
                })
                .toList();
    }

    private void addMember(String roomId, String userId, MemberRole role) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        RoomMember member = RoomMember.builder()
                .roomId(roomId)
                .userId(userId)
                .role(role)
                .joinedAt(Instant.now())
                .build();
        roomMemberRepository.save(member);
    }

    private RoomResponse toResponse(ChatRoom room, String viewerId) {
        permissionService.requireMembership(room.getId(), viewerId);
        List<RoomResponse.MemberSummary> members = new ArrayList<>();
        for (RoomMember member : roomMemberRepository.findByRoomId(room.getId())) {
            userRepository.findById(member.getUserId()).ifPresent(user ->
                    members.add(RoomResponse.MemberSummary.builder()
                            .userId(user.getId())
                            .username(user.getUsername())
                            .role(member.getRole().name())
                            .muted(member.isMuted())
                            .build()));
        }
        return RoomResponse.builder()
                .id(room.getId())
                .type(room.getType())
                .name(room.getName())
                .description(room.getDescription())
                .avatar(room.getAvatar())
                .createdBy(room.getCreatedBy())
                .createdAt(room.getCreatedAt())
                .adminsOnlyMessaging(room.isAdminsOnlyMessaging())
                .adminsOnlyEditing(room.isAdminsOnlyEditing())
                .members(members)
                .build();
    }
}
