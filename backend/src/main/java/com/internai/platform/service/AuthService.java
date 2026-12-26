package com.internai.platform.service;

import com.internai.platform.dto.AuthDtos.*;
import com.internai.platform.entity.Notification;
import com.internai.platform.entity.NotificationType;
import com.internai.platform.entity.Role;
import com.internai.platform.entity.StudentProfile;
import com.internai.platform.entity.User;
import com.internai.platform.exception.BadRequestException;
import com.internai.platform.exception.ConflictException;
import com.internai.platform.exception.ResourceNotFoundException;
import com.internai.platform.repository.NotificationRepository;
import com.internai.platform.repository.StudentProfileRepository;
import com.internai.platform.repository.UserRepository;
import com.internai.platform.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthService(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil,
            AuthenticationManager authenticationManager
    ) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (!req.password().equals(req.confirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match.");
        }
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.STUDENT);
        user.setActive(true);
        user = userRepository.save(user);

        StudentProfile profile = new StudentProfile();
        profile.setUser(user);
        profile.setCollegeName(req.collegeName().trim());
        profile.setDepartment(req.department().trim());
        profile.setGraduationYear(req.graduationYear());
        profile.setProfileCompletion(25);
        profile = studentProfileRepository.save(profile);

        Notification welcome = new Notification();
        welcome.setUser(user);
        welcome.setTitle("Welcome to InternAI!");
        welcome.setMessage("Complete your skills, projects, and career interests in My Profile to unlock AI-powered internship recommendations.");
        welcome.setType(NotificationType.PROFILE_REMINDER);
        notificationRepository.save(welcome);

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        return new AuthResponse(token, "Bearer", toSummary(user, profile));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found."));
        if (!user.isActive()) {
            throw new BadRequestException("Your account has been deactivated. Please contact the administrator.");
        }

        StudentProfile profile = studentProfileRepository.findByUserId(user.getId()).orElse(null);
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        return new AuthResponse(token, "Bearer", toSummary(user, profile));
    }

    public UserSummary getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        StudentProfile profile = studentProfileRepository.findByUserId(user.getId()).orElse(null);
        return toSummary(user, profile);
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with that email address."));
        String resetToken = UUID.randomUUID().toString();
        user.setResetToken(resetToken);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
        userRepository.save(user);

        // In production, dispatch this token via SMTP email rather than returning it in API output.
        return new MessageResponse(
                "Password reset token generated for local demonstration (expires in 30 minutes). In production, this would be sent by email.",
                resetToken
        );
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByResetToken(req.token().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));
        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Password reset token has expired. Please request a new one.");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
        return new MessageResponse("Password updated successfully. You can now sign in.", null);
    }

    private UserSummary toSummary(User user, StudentProfile profile) {
        return new UserSummary(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.isActive(),
                profile != null ? profile.getId() : null,
                profile != null ? profile.getProfileCompletion() : 100
        );
    }
}
