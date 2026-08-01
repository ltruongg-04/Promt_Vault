package com.promptvault.config;

import com.promptvault.security.JwtAuthenticationFilter;
import com.promptvault.security.ResourceAccessFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final CorsConfigurationSource corsConfigurationSource;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final ResourceAccessFilter resourceAccessFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // ========================================
                // Public endpoints (no authentication)
                // ORDER MATTERS: More specific patterns MUST come before general patterns.
                // ========================================
                .requestMatchers("/api/v1/auth/register").permitAll()
                .requestMatchers("/api/v1/auth/login").permitAll()
                .requestMatchers("/api/v1/auth/refresh").permitAll()
                .requestMatchers("/api/v1/auth/logout").permitAll()
                .requestMatchers("/api/v1/public/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/api-docs/**", "/swagger-ui.html").permitAll()

                // Static uploads — images/videos are public, files are protected by ResourceAccessFilter
                .requestMatchers("/uploads/**").permitAll()

                // VNPay callback endpoints (called by VNPay server, NOT by authenticated user)
                // IMPORTANT: These MUST be before "/api/v1/payments/**".authenticated()
                .requestMatchers("/api/v1/payments/vnpay/callback").permitAll()
                .requestMatchers("/api/v1/payments/vnpay/ipn").permitAll()

                // ========================================
                // Admin endpoints — require ADMIN role
                // ========================================
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")

                // ========================================
                // Authenticated endpoints
                // ========================================
                .requestMatchers("/api/v1/auth/me").authenticated()
                .requestMatchers("/api/v1/me/**").authenticated()
                .requestMatchers("/api/v1/orders/**").authenticated()
                .requestMatchers("/api/v1/payments/**").authenticated()
                .requestMatchers("/api/v1/workflows/run").authenticated()
                .requestMatchers("/api/v1/workflows/jobs/**").authenticated()
                .requestMatchers("/api/v1/workflows/templates").permitAll()
                .requestMatchers("/api/v1/workflows/status").permitAll()
                .requestMatchers("/api/v1/workflows/output/**").permitAll()

                // Everything else requires authentication
                .anyRequest().authenticated()
            )
            // Add JWT filter before UsernamePasswordAuthenticationFilter
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
            // Add resource access filter after JWT filter
            .addFilterAfter(resourceAccessFilter, JwtAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
