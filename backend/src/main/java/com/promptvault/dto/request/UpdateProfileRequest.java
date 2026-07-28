package com.promptvault.dto.request;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateProfileRequest {

    @Size(max = 100, message = "Họ tên không quá 100 ký tự")
    private String fullName;

    @Size(max = 20, message = "Số điện thoại không quá 20 ký tự")
    private String phone;

    @Size(max = 500, message = "URL avatar không quá 500 ký tự")
    private String avatarUrl;

    private LocalDate dateOfBirth;
}
