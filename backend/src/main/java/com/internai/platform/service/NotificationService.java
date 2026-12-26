package com.internai.platform.service;

import com.internai.platform.dto.PlatformDtos.*;
import com.internai.platform.entity.Notification;
import com.internai.platform.entity.NotificationType;
import com.internai.platform.entity.Role;
import com.internai.platform.entity.User;
import com.internai.platform.exception.ResourceNotFoundException;
import com.internai.platform.repository.NotificationRepository;
import com.internai.platform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public long getUnreadCount(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return notificationRepository.countByUserIdAndReadFalse(user.getId());
    }

    @Transactional
    public void markRead(String email, Long notificationId) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!n.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Notification not found.");
        }
        n.setRead(true);
        notificationRepository.save(n);
    }

    @Transactional
    public void markAllRead(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        List<Notification> unread = notificationRepository.findByUserIdAndReadFalse(user.getId());
        for (Notification n : unread) n.setRead(true);
        notificationRepository.saveAll(unread);
    }

    @Transactional
    public int broadcastToStudents(BroadcastNotificationRequest req) {
        NotificationType type = NotificationType.SYSTEM;
        if (req.type() != null && !req.type().isBlank()) {
            try {
                type = NotificationType.valueOf(req.type().trim().toUpperCase());
            } catch (IllegalArgumentException ignored) {}
        }
        List<User> students = userRepository.findByRole(Role.STUDENT);
        for (User s : students) {
            Notification n = new Notification();
            n.setUser(s);
            n.setTitle(req.title().trim());
            n.setMessage(req.message().trim());
            n.setType(type);
            notificationRepository.save(n);
        }
        return students.size();
    }

    public NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getType().name(),
                n.isRead(),
                n.getRelatedEntityId(),
                n.getRelatedEntityType(),
                n.getCreatedAt()
        );
    }
}
