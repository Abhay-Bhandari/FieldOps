
package com.fieldops.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import com.fieldops.dto.CreateTechnicianRequest;
import com.fieldops.entity.Role;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.fieldops.dto.AuthResponse;
import com.fieldops.dto.LoginRequest;
import com.fieldops.entity.User;
import com.fieldops.repository.UserRepository;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtEncoder jwtEncoder;

  public AuthService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      JwtEncoder jwtEncoder) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtEncoder = jwtEncoder;
  }

  public AuthResponse login(LoginRequest request) {

    User user = userRepository.findByEmail(request.getEmail())
        .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

    if (!passwordEncoder.matches(
        request.getPassword(), user.getPassword())) {
      throw new BadCredentialsException("Invalid email or password");
    }

    Instant now = Instant.now();

    JwtClaimsSet claims = JwtClaimsSet.builder()
        .issuer("fieldops")
        .issuedAt(now)
        .expiresAt(now.plus(24, ChronoUnit.HOURS))
        .subject(user.getEmail())
        .claim("role", user.getRole().name())
        .build();

    JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

    String token = jwtEncoder.encode(
        JwtEncoderParameters.from(header, claims)).getTokenValue();

    return new AuthResponse(
        token,
        user.getEmail(),
        user.getName(),
        user.getRole().name());
  }

  public String createTechnician(CreateTechnicianRequest request) {

    if (userRepository.existsByEmail(request.getEmail())) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT,
          "Email is already registered");
    }

    User technician = new User();

    technician.setName(request.getName());
    technician.setEmail(request.getEmail());
    technician.setPassword(
        passwordEncoder.encode(request.getPassword()));
    technician.setRole(Role.TECHNICIAN);

    userRepository.save(technician);

    return "Technician account created successfully";
  }
}
