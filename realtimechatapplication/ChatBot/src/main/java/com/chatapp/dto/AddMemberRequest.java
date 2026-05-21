package com.chatapp.dto;

import com.chatapp.enums.MemberRole;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddMemberRequest {

    @NotBlank
    private String userId;

    private MemberRole role;
}
