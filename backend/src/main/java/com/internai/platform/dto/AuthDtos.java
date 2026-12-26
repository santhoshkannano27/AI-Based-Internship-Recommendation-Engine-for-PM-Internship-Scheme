package com.internai.platform.dto;

import jakarta.validation.constraints.*;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120, message = "Full name must be 2 to 120 characters")
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,

            @Pattern(regexp = "^$|^[0-9+\\-\\s]{8,18}$", message = "Invalid phone number")
            String phone,

            @NotBlank(message = "Password is required")
            @Size(min = 8, max = 100, message = "Password must be at least 8 characters")
            @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$", message = "Password must include uppercase, lowercase, and a number")
            String password,

            @NotBlank(message = "Confirm password is required")
            String confirmPassword,

            @NotBlank(message = "College name is required")
            String collegeName,

            @NotBlank(message = "Department is required")
            String department,

            @NotNull(message = "Graduation year is required")
            @Min(2020) @Max(2035)
            Integer graduationYear
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank @Email String email
    ) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 100)
            @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$", message = "Password must include uppercase, lowercase, and a number")
            String newPassword
    ) {}

    public record UserSummary(
            Long id,
            String fullName,
            String email,
            String phone,
            String role,
            boolean active,
            Long studentProfileId,
            Integer profileCompletion
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            UserSummary user
    ) {}

    public record MessageResponse(String message, String detail) {}
}
