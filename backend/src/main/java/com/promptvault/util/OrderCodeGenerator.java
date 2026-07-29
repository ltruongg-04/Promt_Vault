package com.promptvault.util;

import java.security.SecureRandom;

public class OrderCodeGenerator {

    private static final String PREFIX = "PV";
    private static final SecureRandom RANDOM = new SecureRandom();

    private OrderCodeGenerator() {}

    /**
     * Generate order code: PV + timestamp(6) + random(4)
     * Example: PV2607291234
     */
    public static String generate() {
        long ts = System.currentTimeMillis() % 1_000_000;
        int rand = RANDOM.nextInt(10000);
        return String.format("%s%06d%04d", PREFIX, ts, rand);
    }
}
