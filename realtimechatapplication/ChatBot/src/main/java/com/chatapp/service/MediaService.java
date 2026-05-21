package com.chatapp.service;

import com.chatapp.dto.MediaResponse;
import com.chatapp.exception.BadRequestException;
import com.chatapp.model.Media;
import com.chatapp.repository.MediaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.Arrays;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MediaService {

    private final MediaRepository mediaRepository;
    private final PermissionService permissionService;

    @Value("${app.media.upload-dir}")
    private String uploadDir;

    @Value("${app.media.max-size-bytes}")
    private long maxSizeBytes;

    @Value("${app.media.allowed-mime-types}")
    private String allowedMimeTypes;

    public MediaResponse upload(String userId, String roomId, MultipartFile file) throws IOException {
        permissionService.requireMembership(roomId, userId);
        validateFile(file);

        Path directory = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(directory);

        String storedName = UUID.randomUUID() + "_" + sanitizeFilename(file.getOriginalFilename());
        Path target = directory.resolve(storedName);
        Files.copy(file.getInputStream(), target);

        String publicUrl = "/media/files/" + storedName;
        Media media = Media.builder()
                .uploaderId(userId)
                .roomId(roomId)
                .url(publicUrl)
                .mimeType(file.getContentType())
                .size(file.getSize())
                .uploadedAt(Instant.now())
                .build();
        media = mediaRepository.save(media);
        log.info("Media {} uploaded to room {}", media.getId(), roomId);
        return toResponse(media);
    }

    public Page<MediaResponse> listRoomMedia(String roomId, String userId, Pageable pageable) {
        permissionService.requireMembership(roomId, userId);
        return mediaRepository.findByRoomIdOrderByUploadedAtDesc(roomId, pageable)
                .map(this::toResponse);
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is required");
        }
        if (file.getSize() > maxSizeBytes) {
            throw new BadRequestException("File exceeds maximum allowed size");
        }
        Set<String> allowed = Arrays.stream(allowedMimeTypes.split(","))
                .map(String::trim)
                .collect(Collectors.toSet());
        String contentType = file.getContentType();
        if (contentType == null || !allowed.contains(contentType)) {
            throw new BadRequestException("MIME type not allowed: " + contentType);
        }
    }

    private String sanitizeFilename(String original) {
        if (original == null) {
            return "file";
        }
        return original.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private MediaResponse toResponse(Media media) {
        return MediaResponse.builder()
                .id(media.getId())
                .uploaderId(media.getUploaderId())
                .roomId(media.getRoomId())
                .url(media.getUrl())
                .mimeType(media.getMimeType())
                .size(media.getSize())
                .uploadedAt(media.getUploadedAt())
                .build();
    }
}
