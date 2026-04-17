package officesystem.mapper;

import lombok.RequiredArgsConstructor;
import officesystem.dto.requestDto.UserDto;
import officesystem.dto.requestDto.UserUpdateDto;
import officesystem.dto.responseDto.UserResponseDto;
import officesystem.entity.DepartmentEntity;
import officesystem.entity.UserEntity;
import officesystem.entity.enums.UserRole;
import officesystem.entity.enums.Status;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserMapper {
    private final BCryptPasswordEncoder bCryptPasswordEncoder;
    public UserEntity toEntity(UserDto dto, DepartmentEntity departmentEntity) {
        UserEntity user = new UserEntity();
        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setDepartment(departmentEntity);
        user.setEmail(dto.getEmail());
        user.setPassword(bCryptPasswordEncoder.encode(dto.getPassword()));
        user.setRole(UserRole.EMPLOYEE);
        user.setStatus(Status.ACTIVE);
        return user;
    }
    public UserEntity toEntity(UserUpdateDto dto, UserEntity userEntity) {
        if (dto.getFirstName() != null) {
            userEntity.setFirstName(dto.getFirstName());
        }
        if (dto.getLastName() != null) {
            userEntity.setLastName(dto.getLastName());
        }
        if (dto.getEmail() != null) {
            userEntity.setEmail(dto.getEmail());
        }
        if (dto.getPassword() != null) {
            userEntity.setPassword(bCryptPasswordEncoder.encode(dto.getPassword()));
        }
        return userEntity;
    }
    public UserResponseDto toDto(UserEntity userEntity) {
        String departmentName = null;
        if (userEntity.getDepartment() != null) {
            departmentName = userEntity.getDepartment().getName();
        }
        UserResponseDto userResponseDto = new UserResponseDto();
        userResponseDto.setUuid(userEntity.getId());
        userResponseDto.setFirstName(userEntity.getFirstName());
        userResponseDto.setLastName(userEntity.getLastName());
        userResponseDto.setEmail(userEntity.getEmail());
        userResponseDto.setDepartment(departmentName);
        userResponseDto.setStatus(userEntity.getStatus().toString());
        userResponseDto.setRole("ROLE_" + userEntity.getRole().toString());
        return userResponseDto;
    }
}
