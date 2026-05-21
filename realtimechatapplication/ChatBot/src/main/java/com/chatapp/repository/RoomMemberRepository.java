package com.chatapp.repository;

import com.chatapp.model.RoomMember;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface RoomMemberRepository extends MongoRepository<RoomMember, String> {

    Optional<RoomMember> findByRoomIdAndUserId(String roomId, String userId);

    List<RoomMember> findByRoomId(String roomId);

    List<RoomMember> findByUserId(String userId);

    boolean existsByRoomIdAndUserId(String roomId, String userId);

    void deleteByRoomIdAndUserId(String roomId, String userId);

    List<RoomMember> findByRoomIdAndUserIdIn(String roomId, List<String> userIds);
}
