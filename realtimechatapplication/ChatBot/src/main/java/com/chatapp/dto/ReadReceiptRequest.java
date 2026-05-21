package com.chatapp.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReadReceiptRequest {

    @NotBlank
    private String messageId;
}
