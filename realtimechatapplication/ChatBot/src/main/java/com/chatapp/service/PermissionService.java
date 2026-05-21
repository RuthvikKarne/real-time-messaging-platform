package com.chatapp.service;

import com.chatapp.enums.MemberRole;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.exception.UnauthorizedActionException;
import com.chatapp.model.ChatRoom;
import com.chatapp.model.RoomMember;
import com.chatapp.repository.ChatRoomRepository;
import com.chatapp.repository.RoomMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PermissionService {

    private final RoomMemberRepository roomMemberRepository;
    private final ChatRoomRepository chatRoomRepository;

    public RoomMember requireMembership(String roomId, String userId) {
        return roomMemberRepository.findByRoomIdAndUserId(roomId, userId)
                .orElseThrow(() -> new UnauthorizedActionException("Not a member of this room"));
    }

    public ChatRoom requireRoom(String roomId) {
        return chatRoomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));
    }

    public void requireCanSendMessage(String roomId, String userId) {
        ChatRoom room = requireRoom(roomId);
        RoomMember member = requireMembership(roomId, userId);
        if (room.isAdminsOnlyMessaging() && !isAdminOrOwner(member)) {
            throw new UnauthorizedActionException("Only admins can send messages in this room");
        }
    }

    public void requireCanEditMessage(String roomId, String userId, String messageSenderId) {
        if (!userId.equals(messageSenderId)) {
            ChatRoom room = requireRoom(roomId);
            RoomMember member = requireMembership(roomId, userId);
            if (room.isAdminsOnlyEditing() && !isAdminOrOwner(member)) {
                throw new UnauthorizedActionException("Only admins can edit messages in this room");
            }
            if (!room.isAdminsOnlyEditing()) {
                throw new UnauthorizedActionException("Cannot edit another user's message");
            }
        } else {
            requireMembership(roomId, userId);
        }
    }

    public void requireAdmin(String roomId, String userId) {
        RoomMember member = requireMembership(roomId, userId);
        if (!isAdminOrOwner(member)) {
            throw new UnauthorizedActionException("Admin privileges required");
        }
    }

    public void requireOwner(String roomId, String userId) {
        RoomMember member = requireMembership(roomId, userId);
        if (member.getRole() != MemberRole.OWNER) {
            throw new UnauthorizedActionException("Owner privileges required");
        }
    }

    private boolean isAdminOrOwner(RoomMember member) {
        return member.getRole() == MemberRole.ADMIN || member.getRole() == MemberRole.OWNER;
    }
}
