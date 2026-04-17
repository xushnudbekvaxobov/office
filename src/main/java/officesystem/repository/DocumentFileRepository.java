package officesystem.repository;

import officesystem.entity.DocumentFileEntity;
import officesystem.entity.UserEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface DocumentFileRepository extends JpaRepository<DocumentFileEntity, UUID> {
    Page<DocumentFileEntity> findAllBySubmittedBy(UserEntity submittedBy, Pageable pageable);
    Page<DocumentFileEntity> findAllByReviewer(UserEntity submittedBy, Pageable pageable);
    Optional<DocumentFileEntity> findByIdAndReviewer_Email(UUID id, String email);

}
