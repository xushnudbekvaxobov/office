package officesystem.mapper;

import officesystem.dto.responseDto.DepartmentResponseDto;
import officesystem.entity.DepartmentEntity;
import org.springframework.stereotype.Component;

@Component
public class DepartmentMapper {
    public DepartmentResponseDto toDto(DepartmentEntity department) {
        DepartmentResponseDto departmentResponseDto = new DepartmentResponseDto();
        departmentResponseDto.setName(department.getName());
        departmentResponseDto.setStatus(department.getStatus());
        return departmentResponseDto;
    }
}
