package com.promptvault.service;

import com.promptvault.dto.request.ChangePasswordRequest;
import com.promptvault.dto.request.LoginRequest;
import com.promptvault.dto.request.RegisterRequest;
import com.promptvault.dto.request.UpdateProfileRequest;
import com.promptvault.dto.response.AuthResponse;
import com.promptvault.dto.response.UserResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request, HttpServletResponse response);

    AuthResponse login(LoginRequest request, HttpServletRequest httpRequest, HttpServletResponse httpResponse);

    AuthResponse refreshToken(String refreshTokenValue, HttpServletResponse response);

    void logout(String refreshTokenValue, HttpServletResponse response);

    UserResponse getCurrentUser(String email);

    UserResponse updateProfile(String email, UpdateProfileRequest request);

    void changePassword(String email, ChangePasswordRequest request);
}
