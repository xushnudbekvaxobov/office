package officesystem.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import officesystem.dto.requestDto.LoginDto;
import officesystem.dto.requestDto.UserDto;
import officesystem.dto.responseDto.ApiResponse;
import officesystem.dto.responseDto.LoginResponseDto;
import officesystem.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {
    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponseDto>> login(@Valid @RequestBody LoginDto loginDto) {
        LoginResponseDto response = userService.login(loginDto);
        return ResponseEntity.ok(new ApiResponse<>(true, "successfully", response, 200));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Void>> register(@Valid @RequestBody UserDto userDto) {
        userService.register(userDto);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new ApiResponse<>(true, "successfully", null, 200));
    }
}

