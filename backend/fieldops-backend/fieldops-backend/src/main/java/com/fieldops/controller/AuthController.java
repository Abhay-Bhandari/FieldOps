
package com.fieldops.controller;

import com.fieldops.dto.AuthResponse;
import com.fieldops.dto.LoginRequest;
import com.fieldops.service.AuthService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fieldops.dto.CreateTechnicianRequest;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @PostMapping("/login")
  public ResponseEntity<AuthResponse> login(
      @RequestBody LoginRequest request) {

    AuthResponse response = authService.login(request);

    return ResponseEntity.ok(response);
  }

  @PostMapping("/technicians")
  @PreAuthorize("hasRole('SUPERVISOR')")
  public ResponseEntity<String> createTechnician(
      @RequestBody CreateTechnicianRequest request) {

    String response = authService.createTechnician(request);

    return ResponseEntity.status(201).body(response);
  }
}
