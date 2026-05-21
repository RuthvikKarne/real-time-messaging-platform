package com.chatapp.controller;

import com.chatapp.dto.AddMemberRequest;
import com.chatapp.dto.CreateRoomRequest;
import com.chatapp.dto.RoomResponse;
import com.chatapp.dto.UpdateRoomSettingsRequest;
import com.chatapp.security.PrincipalUtils;
import com.chatapp.service.RoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @GetMapping
    public List<RoomResponse> listRooms() {
        return roomService.listRoomsForUser(PrincipalUtils.currentUserId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomResponse createRoom(@Valid @RequestBody CreateRoomRequest request) {
        return roomService.createRoom(PrincipalUtils.currentUserId(), request);
    }

    @GetMapping("/{id}")
    public RoomResponse getRoom(@PathVariable String id) {
        return roomService.getRoom(id, PrincipalUtils.currentUserId());
    }

    @PostMapping("/{id}/join")
    public RoomResponse joinRoom(@PathVariable String id) {
        return roomService.joinRoom(id, PrincipalUtils.currentUserId());
    }

    @PostMapping("/{id}/members")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addMember(@PathVariable String id, @Valid @RequestBody AddMemberRequest request) {
        roomService.addMemberToRoom(id, PrincipalUtils.currentUserId(), request);
    }

    @DeleteMapping("/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeMember(@PathVariable String id, @PathVariable String userId) {
        roomService.removeMember(id, PrincipalUtils.currentUserId(), userId);
    }

    @PutMapping("/{id}/settings")
    public RoomResponse updateSettings(@PathVariable String id, @RequestBody UpdateRoomSettingsRequest request) {
        roomService.updateSettings(id, PrincipalUtils.currentUserId(), request);
        return roomService.getRoom(id, PrincipalUtils.currentUserId());
    }

    @GetMapping("/{id}/members/search")
    public List<RoomResponse.MemberSummary> searchMembers(
            @PathVariable String id,
            @RequestParam String q) {
        return roomService.searchMembers(id, PrincipalUtils.currentUserId(), q);
    }
}
