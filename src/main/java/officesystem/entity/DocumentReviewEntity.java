package officesystem.entity;

import jakarta.persistence.*;
import lombok.*;
import officesystem.entity.enums.ReviewAction;

import java.time.LocalDateTime;

@Entity
@Table(name = "document_reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentReviewEntity extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_file_id", nullable = false)
    private DocumentFileEntity documentFile;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private UserEntity reviewer;
    @Column(name = "comment", columnDefinition = "TEXT")
    private String comment;
    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;
    @Enumerated(EnumType.STRING)
    @Column(name = "review_action", nullable = false, length = 30)
    private ReviewAction reviewAction;
}