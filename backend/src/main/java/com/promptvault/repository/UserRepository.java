package com.promptvault.repository;

import com.promptvault.entity.User;
import com.promptvault.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    Optional<User> findByEmailAndStatus(String email, UserStatus status);

    org.springframework.data.domain.Page<User> findByUsernameContainingOrEmailContaining(
            String usernameKeyword, String emailKeyword, org.springframework.data.domain.Pageable pageable);
}
