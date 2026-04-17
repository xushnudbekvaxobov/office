package officesystem.repository;

import officesystem.entity.DocumentReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface DocumentReviewRepository extends JpaRepository<DocumentReviewEntity, UUID> {
}
