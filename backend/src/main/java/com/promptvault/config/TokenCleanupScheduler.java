package com.promptvault.config;

import com.promptvault.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Scheduled tasks for cleaning up expired data.
 * Prevents tables from growing indefinitely.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TokenCleanupScheduler {

    private final RefreshTokenRepository refreshTokenRepository;

    /**
     * Delete expired refresh tokens every day at 3:00 AM.
     */
    @Scheduled(cron = "0 0 3 * * ?")
    @Transactional
    public void cleanupExpiredRefreshTokens() {
        refreshTokenRepository.deleteAllExpired(LocalDateTime.now());
        log.info("Expired refresh tokens cleaned up.");
    }
}
