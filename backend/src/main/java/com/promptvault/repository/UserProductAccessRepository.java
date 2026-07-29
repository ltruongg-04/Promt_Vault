package com.promptvault.repository;

import com.promptvault.entity.UserProductAccess;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserProductAccessRepository extends JpaRepository<UserProductAccess, Long> {

    boolean existsByUserIdAndProductIdAndIsActiveTrue(Long userId, Long productId);

    Optional<UserProductAccess> findByUserIdAndProductId(Long userId, Long productId);

    Page<UserProductAccess> findByUserIdAndIsActiveTrue(Long userId, Pageable pageable);
}
