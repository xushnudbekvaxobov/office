package officesystem.dto.responseDto;

import lombok.Data;
import officesystem.entity.DepartmentEntity;
import officesystem.entity.enums.UserRole;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class UserResponseDto {
    private UUID uuid;
    private String firstName;
    private String lastName;
    private String department;
    private String email;
    private String status;
    private String role;
}
