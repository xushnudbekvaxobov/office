package officesystem.service;

import officesystem.dto.requestDto.LoginDto;
import officesystem.dto.requestDto.UserDto;
import officesystem.dto.requestDto.UserUpdateDto;
import officesystem.dto.responseDto.LoginResponseDto;
import officesystem.dto.responseDto.PageResponseDto;
import officesystem.dto.responseDto.UserResponseDto;
import officesystem.entity.enums.Status;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

@Service
public interface UserService {
    void register(UserDto dto);
    LoginResponseDto login(LoginDto dto);
    UserResponseDto updateCurrentUser(UserUpdateDto dto, String email);
    UserResponseDto updateUser(UUID id, UserUpdateDto dto);
    void delete(UUID uuid);
    PageResponseDto<UserResponseDto> getAllUsers(Status status, Pageable pageable);
    UserResponseDto getUserById(UUID id);
    Long getUsersCount();

}
