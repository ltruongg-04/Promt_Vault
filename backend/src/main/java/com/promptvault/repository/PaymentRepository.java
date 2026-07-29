package com.promptvault.repository;

import com.promptvault.entity.Payment;
import com.promptvault.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    Optional<Payment> findByIdempotentKey(String idempotentKey);

    boolean existsByIdempotentKey(String idempotentKey);

    Optional<Payment> findByTransactionCode(String transactionCode);
}
