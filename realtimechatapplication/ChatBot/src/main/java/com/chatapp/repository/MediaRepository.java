package com.chatapp.repository;

import com.chatapp.model.Media;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MediaRepository extends MongoRepository<Media, String> {

    Page<Media> findByRoomIdOrderByUploadedAtDesc(String roomId, Pageable pageable);
}
