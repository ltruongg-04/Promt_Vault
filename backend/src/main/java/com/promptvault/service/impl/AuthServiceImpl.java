package com.promptvault.service.impl;

import com.promptvault.dto.request.ChangePasswordRequest;
import com.promptvault.dto.request.LoginRequest;
import com.promptvault.dto.request.RegisterRequest;
import com.promptvault.dto.request.UpdateProfileRequest;
import com.promptvault.dto.response.AuthResponse;
import com.promptvault.dto.response.UserResponse;
import com.promptvault.entity.RefreshToken;
import com.promptvault.entity.User;
import com.promptvault.entity.UserProfile;
import com.promptvault.enums.UserRole;
import com.promptvault.enums.UserStatus;
import com.promptvault.exception.BusinessException;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.RefreshTokenRepository;
import com.promptvault.repository.UserProfileRepository;
import com.promptvault.repository.UserRepository;
import com.promptvault.security.JwtTokenProvider;
import com.promptvault.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    @Value("${app.cookie.secure:false}")
    private boolean cookieSecure;

    private static final int MAX_REFRESH_TOKENS_PER_USER = 5;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request, HttpServletResponse response) {
        // Check duplicate email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email đã được sử dụng");
        }

        // Check duplicate username
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Tên đăng nhập đã tồn tại");
        }

        // Create user
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(UserRole.USER)
                .status(UserStatus.ACTIVE)
                .emailVerified(false)
                .build();

        user = userRepository.save(user);

        // Create profile
        UserProfile profile = UserProfile.builder()
                .user(user)
                .fullName(request.getFullName())
                .build();
        userProfileRepository.save(profile);
        user.setProfile(profile);

        // Generate tokens
        String accessToken = jwtTokenProvider.generateAccessToken(user.getEmail());
        createAndSetRefreshTokenCookie(user, null, null, response);

        log.info("User registered: {}", user.getEmail());

        return AuthResponse.of(
                accessToken,
                jwtTokenProvider.getAccessTokenExpiration(),
                UserResponse.fromEntity(user)
        );
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request, HttpServletRequest httpRequest, HttpServletResponse httpResponse) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );

            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "email", request.getEmail()));

            // Generate access token
            String accessToken = jwtTokenProvider.generateAccessToken(authentication);

            // Generate refresh token and set as cookie
            String deviceInfo = httpRequest.getHeader("User-Agent");
            String ipAddress = getClientIp(httpRequest);
            createAndSetRefreshTokenCookie(user, deviceInfo, ipAddress, httpResponse);

            log.info("User logged in: {}", user.getEmail());

            return AuthResponse.of(
                    accessToken,
                    jwtTokenProvider.getAccessTokenExpiration(),
                    UserResponse.fromEntity(user)
            );
        } catch (BadCredentialsException e) {
            throw new BusinessException("Email hoặc mật khẩu không chính xác");
        }
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(String refreshTokenValue, HttpServletResponse response) {
        if (refreshTokenValue == null || refreshTokenValue.isBlank()) {
            throw new BusinessException("Refresh token không hợp lệ");
        }

        RefreshToken refreshToken = refreshTokenRepository.findByTokenAndIsRevokedFalse(refreshTokenValue)
                .orElseThrow(() -> new BusinessException("Refresh token không tồn tại hoặc đã bị thu hồi"));

        if (refreshToken.isExpired()) {
            refreshToken.setIsRevoked(true);
            refreshTokenRepository.save(refreshToken);
            throw new BusinessException("Refresh token đã hết hạn, vui lòng đăng nhập lại");
        }

        User user = refreshToken.getUser();

        // Revoke old token
        refreshToken.setIsRevoked(true);
        refreshTokenRepository.save(refreshToken);

        // Generate new tokens (token rotation)
        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getEmail());
        createAndSetRefreshTokenCookie(user, refreshToken.getDeviceInfo(), refreshToken.getIpAddress(), response);

        log.info("Token refreshed for user: {}", user.getEmail());

        return AuthResponse.of(
                newAccessToken,
                jwtTokenProvider.getAccessTokenExpiration(),
                UserResponse.fromEntity(user)
        );
    }

    @Override
    @Transactional
    public void logout(String refreshTokenValue, HttpServletResponse response) {
        if (refreshTokenValue != null && !refreshTokenValue.isBlank()) {
            refreshTokenRepository.findByTokenAndIsRevokedFalse(refreshTokenValue)
                    .ifPresent(token -> {
                        token.setIsRevoked(true);
                        refreshTokenRepository.save(token);
                    });
        }

        // Clear refresh token cookie
        clearRefreshTokenCookie(response);

        log.info("User logged out");
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return UserResponse.fromEntity(user);
    }

    @Override
    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        UserProfile profile = user.getProfile();
        if (profile == null) {
            profile = UserProfile.builder().user(user).build();
        }

        if (request.getFullName() != null) {
            profile.setFullName(request.getFullName());
        }
        if (request.getPhone() != null) {
            profile.setPhone(request.getPhone());
        }
        if (request.getAvatarUrl() != null) {
            profile.setAvatarUrl(request.getAvatarUrl());
        }
        if (request.getDateOfBirth() != null) {
            profile.setDateOfBirth(request.getDateOfBirth());
        }

        userProfileRepository.save(profile);
        user.setProfile(profile);

        log.info("Profile updated for user: {}", email);

        return UserResponse.fromEntity(user);
    }

    @Override
    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BusinessException("Mật khẩu hiện tại không chính xác");
        }

        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new BusinessException("Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Revoke all refresh tokens (force re-login)
        refreshTokenRepository.revokeAllByUserId(user.getId());

        log.info("Password changed for user: {}", email);
    }

    // ========== Private Helpers ==========

    private void createAndSetRefreshTokenCookie(User user, String deviceInfo, String ipAddress, HttpServletResponse response) {
        // Limit refresh tokens per user
        long tokenCount = refreshTokenRepository.countByUserIdAndIsRevokedFalse(user.getId());
        if (tokenCount >= MAX_REFRESH_TOKENS_PER_USER) {
            refreshTokenRepository.revokeAllByUserId(user.getId());
        }

        String tokenValue = jwtTokenProvider.generateRefreshTokenValue();
        long expirationMs = jwtTokenProvider.getRefreshTokenExpiration();

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(tokenValue)
                .deviceInfo(deviceInfo)
                .ipAddress(ipAddress)
                .expiresAt(LocalDateTime.now().plusSeconds(expirationMs / 1000))
                .isRevoked(false)
                .build();

        refreshTokenRepository.save(refreshToken);

        // Set as HTTP-only cookie
        Cookie cookie = new Cookie("refreshToken", tokenValue);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure); // Controlled via app.cookie.secure property
        cookie.setPath("/api/v1/auth");
        cookie.setMaxAge((int) (expirationMs / 1000));
        response.addCookie(cookie);
    }

    private void clearRefreshTokenCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie("refreshToken", "");
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/api/v1/auth");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
