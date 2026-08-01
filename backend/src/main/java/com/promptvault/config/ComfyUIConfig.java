package com.promptvault.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "comfyui")
@Getter
@Setter
public class ComfyUIConfig {

    private String baseUrl = "http://localhost:8188";
    private String outputDir = "./comfyui-outputs";
    private int pollIntervalMs = 2000;
    private int maxPollAttempts = 300; // 10 minutes max
}
