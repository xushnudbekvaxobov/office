package officesystem.service;

import officesystem.dto.responseDto.DepartmentResponseDto;
import officesystem.entity.enums.Status;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public interface DepartmentService {
    void addDepartment(String name);
    void updateDepartment( UUID id, String name);
    void deleteDepartment(UUID id);
    DepartmentResponseDto  getDepartmentById(UUID id,  Status status);
    List<DepartmentResponseDto> getAllDepartments(Status status);
}
