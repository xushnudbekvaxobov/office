package officesystem.entity;

import jakarta.persistence.*;
import lombok.*;
import officesystem.entity.enums.DocumentStatus;

import java.util.List;

@Entity
@Table(name = "document_files")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentFileEntity extends BaseEntity {
    @Column(name = "original_name", nullable = false)
    private String originalName;
    @OneToMany(mappedBy = "documentFile", cascade = CascadeType.ALL, orphanRemoval = true)
    List<DocumentReviewEntity> reviews;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitted_by", nullable = false)
    private UserEntity submittedBy;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewer_id")
    private UserEntity reviewer;
    @Column(name = "s3_key", nullable = false, unique = true)
    private String s3Key;
    @Column(name = "file_url", nullable = false)
    private String fileUrl;
    @Column(name = "file_type", nullable = false, length = 100)
    private String fileType;
    @Column(name = "file_size", nullable = false)
    private Long fileSize;
    @Column(name = "title", nullable = false, length = 255)
    private String title;
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private DocumentStatus status;
}
