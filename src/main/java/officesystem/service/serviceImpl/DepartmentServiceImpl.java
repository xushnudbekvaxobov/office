package officesystem.service.serviceImpl;

import officesystem.dto.responseDto.DepartmentResponseDto;
import officesystem.entity.DepartmentEntity;
import officesystem.entity.enums.Status;
import officesystem.exception.AppBadException;
import officesystem.exception.DataNotFoundException;
import officesystem.mapper.DepartmentMapper;
import officesystem.repository.DepartmentRepository;
import officesystem.service.DepartmentService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class DepartmentServiceImpl implements DepartmentService {
    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper departmentMapper;

    public DepartmentServiceImpl(DepartmentRepository departmentRepository, DepartmentMapper departmentMapper) {
        this.departmentRepository = departmentRepository;
        this.departmentMapper = departmentMapper;
    }

    @Override
    public void addDepartment(String name) {
       Optional<DepartmentEntity> departmentEntity =  departmentRepository.findByName(name);
       if (departmentEntity.isPresent()) {
           throw new AppBadException("Department already exists" + name);
       }
       DepartmentEntity departmentEntity1 = new DepartmentEntity();
       departmentEntity1.setName(name);
       departmentEntity1.setStatus(Status.ACTIVE);
       departmentRepository.save(departmentEntity1);
    }

    @Override
    public void updateDepartment(UUID id, String name) {
       DepartmentEntity department = departmentRepository.findById(id).orElseThrow(() -> new DataNotFoundException("Department not found" + name));
       department.setName(name);
       departmentRepository.save(department);
    }

    @Override
    public void deleteDepartment(UUID id) {
        DepartmentEntity department = departmentRepository.findById(id).orElseThrow(() -> new DataNotFoundException("Department not found" + id));
        department.setStatus(Status.DELETED);
        departmentRepository.save(department);
    }

    @Override
    public DepartmentResponseDto getDepartmentById(UUID id, Status status) {
        DepartmentEntity department = departmentRepository.findByIdAndStatus(id, status).orElseThrow(() -> new DataNotFoundException(status + " department not found"));
        return departmentMapper.toDto(department);
    }

    @Override
    public List<DepartmentResponseDto> getAllDepartments(Status status) {
        List<DepartmentEntity> departmentEntityList = departmentRepository.findAllByStatus(status);
        return departmentEntityList.stream().map(departmentMapper::toDto).toList();
    }
}
