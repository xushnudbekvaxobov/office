package officesystem.repository;

import officesystem.entity.DepartmentEntity;
import officesystem.entity.enums.Status;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DepartmentRepository extends JpaRepository<DepartmentEntity, UUID> {
    Optional<DepartmentEntity> findByName(String name);
    Optional<DepartmentEntity> findByIdAndStatus(UUID id, Status status);
    List<DepartmentEntity> findAllByStatus(Status status);
}
