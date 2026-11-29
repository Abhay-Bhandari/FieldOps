
package com.fieldops.config;

import com.fieldops.entity.Role;
import com.fieldops.entity.User;
import com.fieldops.entity.WorkOrder;

import com.fieldops.repository.UserRepository;
import com.fieldops.repository.WorkOrderRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

  @Value("${bootstrap.supervisor.name}")
  private String name;

  @Value("${bootstrap.supervisor.email}")
  private String email;

  @Value("${bootstrap.supervisor.password}")
  private String password;

  @Bean
  CommandLineRunner initializeData(
      UserRepository userRepository,
      WorkOrderRepository workOrderRepository,
      PasswordEncoder passwordEncoder) {

    return args -> {

      // Initialize sample work orders
      if (workOrderRepository.count() == 0) {

        workOrderRepository.save(new WorkOrder(
            "WO-101",
            "Inspect electrical panel",
            "Building A, Floor 2",
            "HIGH",
            "ASSIGNED",
            "AST-101"));

        workOrderRepository.save(new WorkOrder(
            "WO-102",
            "HVAC maintenance",
            "Building B, Floor 1",
            "MEDIUM",
            "ASSIGNED",
            "AST-102"));

        workOrderRepository.save(new WorkOrder(
            "WO-103",
            "Generator inspection",
            "Power Room",
            "LOW",
            "COMPLETED",
            "AST-103"));
      }

      // Initialize first supervisor account
      if (!userRepository.existsByEmail(email)) {

        User supervisor = new User();

        supervisor.setName(name);
        supervisor.setEmail(email);
        supervisor.setPassword(
            passwordEncoder.encode(password));

        supervisor.setRole(Role.SUPERVISOR);

        userRepository.save(supervisor);

        System.out.println(
            "Initial supervisor account created successfully!");
      }
    };
  }
}
