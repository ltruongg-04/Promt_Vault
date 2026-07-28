package com.promptvault.util;

import java.text.Normalizer;
import java.util.regex.Pattern;

/**
 * Utility class for generating URL-safe slugs from Vietnamese text.
 */
public class SlugUtils {

    private SlugUtils() {
    }

    private static final Pattern NON_LATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s]+");
    private static final Pattern MULTIPLE_DASHES = Pattern.compile("-{2,}");

    /**
     * Generate a slug from a string.
     * Example: "Chatbot AI Tuyệt Vời" → "chatbot-ai-tuyet-voi"
     */
    public static String toSlug(String input) {
        if (input == null || input.isBlank()) {
            return "";
        }

        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        // Remove diacritical marks
        normalized = normalized.replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        // Handle special Vietnamese characters
        normalized = normalized.replace("đ", "d").replace("Đ", "d");
        // Replace whitespace with dashes
        normalized = WHITESPACE.matcher(normalized).replaceAll("-");
        // Remove non-latin characters
        normalized = NON_LATIN.matcher(normalized).replaceAll("");
        // Replace multiple dashes
        normalized = MULTIPLE_DASHES.matcher(normalized).replaceAll("-");
        // Lowercase and trim dashes
        normalized = normalized.toLowerCase().replaceAll("^-|-$", "");

        return normalized;
    }
}
