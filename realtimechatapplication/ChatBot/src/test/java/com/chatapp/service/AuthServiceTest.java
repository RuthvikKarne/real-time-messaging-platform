package com.chatapp.service;

import com.chatapp.dto.AuthResponse;
import com.chatapp.dto.LoginRequest;
import com.chatapp.dto.RegisterRequest;
import com.chatapp.exception.ConflictException;
import com.chatapp.model.User;
import com.chatapp.repository.UserRepository;
import com.chatapp.security.JwtUtil;
import com.chatapp.security.SecurityUserPrincipal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    @Test
    void registrationRejectsDuplicateUsernameBeforeSaving() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("ruthvik");
        request.setEmail("ruthvik@example.com");
        request.setPassword("password123");
        when(userRepository.existsByUsername("ruthvik")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(request));

        verify(userRepository, never()).save(any(User.class));
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void registrationRejectsDuplicateEmailBeforeSaving() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("ruthvik");
        request.setEmail("ruthvik@example.com");
        request.setPassword("password123");
        when(userRepository.existsByUsername("ruthvik")).thenReturn(false);
        when(userRepository.existsByEmail("ruthvik@example.com")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(request));

        verify(userRepository, never()).save(any(User.class));
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void registrationStoresEncodedPasswordAndReturnsIssuedToken() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("ruthvik");
        request.setEmail("ruthvik@example.com");
        request.setPassword("password123");
        when(userRepository.existsByUsername("ruthvik")).thenReturn(false);
        when(userRepository.existsByEmail("ruthvik@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId("user-1");
            return user;
        });
        when(jwtUtil.generateToken(any(SecurityUserPrincipal.class))).thenReturn("signed-token");

        AuthResponse response = authService.register(request);

        ArgumentCaptor<User> savedUser = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(savedUser.capture());
        assertEquals("encoded-password", savedUser.getValue().getPassword());
        assertEquals("signed-token", response.getToken());
        assertEquals("user-1", response.getUserId());
        assertEquals("ruthvik", response.getUsername());
        assertEquals("ruthvik@example.com", response.getEmail());
    }

    @Test
    void loginAcceptsEmailWhenUsernameDoesNotMatch() {
        LoginRequest request = new LoginRequest();
        request.setUsernameOrEmail("ruthvik@example.com");
        request.setPassword("password123");
        User user = User.builder()
                .id("user-1")
                .username("ruthvik")
                .email("ruthvik@example.com")
                .password("encoded-password")
                .build();
        when(userRepository.findByUsername("ruthvik@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("ruthvik@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "encoded-password")).thenReturn(true);
        when(jwtUtil.generateToken(any(SecurityUserPrincipal.class))).thenReturn("signed-token");

        AuthResponse response = authService.login(request);

        assertEquals("signed-token", response.getToken());
        assertEquals("user-1", response.getUserId());
        assertEquals("ruthvik", response.getUsername());
    }

    @Test
    void loginRejectsUnknownAccountAndWrongPassword() {
        LoginRequest request = new LoginRequest();
        request.setUsernameOrEmail("ruthvik");
        request.setPassword("wrong-password");

        when(userRepository.findByUsername("ruthvik")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("ruthvik")).thenReturn(Optional.empty());
        assertThrows(BadCredentialsException.class, () -> authService.login(request));

        User user = User.builder()
                .id("user-1")
                .username("ruthvik")
                .email("ruthvik@example.com")
                .password("encoded-password")
                .build();
        when(userRepository.findByUsername("ruthvik")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> authService.login(request));
        verify(jwtUtil, never()).generateToken(any(SecurityUserPrincipal.class));
    }
}
