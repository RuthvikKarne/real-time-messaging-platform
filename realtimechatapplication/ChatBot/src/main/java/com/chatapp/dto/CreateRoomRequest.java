package com.chatapp.dto;

import com.chatapp.enums.RoomType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class CreateRoomRequest {

    @NotNull
    private RoomType type;

    @Size(max = 128)
    private String name;

    @Size(max = 512)
    private String description;

    private List<String> memberUserIds;
}
