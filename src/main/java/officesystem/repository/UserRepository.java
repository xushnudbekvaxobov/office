package officesystem.repository;

import officesystem.entity.UserEntity;
import officesystem.entity.enums.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<UserEntity, UUID> {

    Optional<UserEntity> findByEmail(String email);

    Page<UserEntity> findAllByStatus(Status status, Pageable pageable);
}
