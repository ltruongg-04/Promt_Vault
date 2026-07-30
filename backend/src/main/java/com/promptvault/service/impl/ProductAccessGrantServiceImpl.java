package com.promptvault.service.impl;

import com.promptvault.entity.Order;
import com.promptvault.entity.UserProductAccess;
import com.promptvault.repository.UserProductAccessRepository;
import com.promptvault.service.ProductAccessGrantService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductAccessGrantServiceImpl implements ProductAccessGrantService {

    private final UserProductAccessRepository accessRepository;

    @Override
    @Transactional
    public void grantProductAccess(Order order) {
        for (var item : order.getItems()) {
            if (!accessRepository.existsByUserIdAndProductIdAndIsActiveTrue(
                    order.getUser().getId(), item.getProduct().getId())) {
                UserProductAccess access = UserProductAccess.builder()
                        .user(order.getUser())
                        .product(item.getProduct())
                        .order(order)
                        .accessType(item.getProduct().getAccessType())
                        .build();
                accessRepository.save(access);
                log.info("Access granted: user {} -> product {}",
                        order.getUser().getId(), item.getProduct().getId());
            }
        }
    }
}
