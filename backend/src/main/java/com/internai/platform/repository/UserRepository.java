package com.internai.platform.repository;

import com.internai.platform.entity.Role;
import com.internai.platform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    Optional<User> findByResetToken(String resetToken);
    List<User> findByRole(Role role);
    long countByRole(Role role);
}
