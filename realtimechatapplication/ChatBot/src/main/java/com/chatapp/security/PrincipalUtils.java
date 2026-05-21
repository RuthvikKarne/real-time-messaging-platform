package com.chatapp.security;

import com.chatapp.exception.UnauthorizedActionException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class PrincipalUtils {

    private PrincipalUtils() {
    }

    public static SecurityUserPrincipal currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof SecurityUserPrincipal principal)) {
            throw new UnauthorizedActionException("Not authenticated");
        }
        return principal;
    }

    public static String currentUserId() {
        return currentUser().getId();
    }
}
