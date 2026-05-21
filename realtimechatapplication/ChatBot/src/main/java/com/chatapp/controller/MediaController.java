package com.chatapp.controller;

import com.chatapp.dto.MediaResponse;
import com.chatapp.security.PrincipalUtils;
import com.chatapp.service.MediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/rooms/{roomId}/media")
@RequiredArgsConstructor
public class MediaController {

    private final MediaService mediaService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public MediaResponse upload(
            @PathVariable String roomId,
            @RequestParam("file") MultipartFile file) throws IOException {
        return mediaService.upload(PrincipalUtils.currentUserId(), roomId, file);
    }

    @GetMapping
    public Page<MediaResponse> listMedia(
            @PathVariable String roomId,
            @PageableDefault(size = 30) Pageable pageable) {
        return mediaService.listRoomMedia(roomId, PrincipalUtils.currentUserId(), pageable);
    }
}
