package com.promptvault.config;

import com.promptvault.entity.User;
import com.promptvault.entity.UserProfile;
import com.promptvault.enums.UserRole;
import com.promptvault.enums.UserStatus;
import com.promptvault.repository.UserProfileRepository;
import com.promptvault.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Initializes default admin user on first startup.
 * Uses proper BCrypt encoding instead of hardcoded hash in SQL migration.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        // Update admin password if it exists but has invalid hash
        userRepository.findByEmail("admin@promptvault.com").ifPresent(admin -> {
            // Re-encode password to ensure valid BCrypt hash
            if (!isValidBCryptHash(admin.getPassword())) {
                admin.setPassword(passwordEncoder.encode("Admin@123"));
                userRepository.save(admin);
                log.info("Admin password re-encoded with valid BCrypt hash.");
            }
        });
    }

    private boolean isValidBCryptHash(String hash) {
        // Valid BCrypt hash is 60 chars and starts with $2a$, $2b$, or $2y$
        return hash != null
                && hash.length() == 60
                && (hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$"));
    }
}
