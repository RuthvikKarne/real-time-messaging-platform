package com.chatapp.dto;

import lombok.Data;

@Data
public class UpdateRoomSettingsRequest {

    private Boolean adminsOnlyMessaging;
    private Boolean adminsOnlyEditing;
}
