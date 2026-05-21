package com.chatapp.service;

import com.chatapp.dto.UserSummaryResponse;
import com.chatapp.model.User;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<UserSummaryResponse> searchByUsername(String query) {
        return userRepository.findByUsernameContainingIgnoreCase(query).stream()
                .map(this::toSummary)
                .toList();
    }

    public UserSummaryResponse toSummary(User user) {
        return UserSummaryResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .avatarUrl(user.getAvatarUrl())
                .bio(user.getBio())
                .lastSeen(user.getLastSeen())
                .build();
    }
}
