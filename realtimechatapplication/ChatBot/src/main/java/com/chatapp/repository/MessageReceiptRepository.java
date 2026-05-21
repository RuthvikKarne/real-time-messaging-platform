package com.chatapp.repository;

import com.chatapp.model.MessageReceipt;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface MessageReceiptRepository extends MongoRepository<MessageReceipt, String> {

    Optional<MessageReceipt> findByMessageIdAndUserId(String messageId, String userId);

    List<MessageReceipt> findByMessageId(String messageId);
}
