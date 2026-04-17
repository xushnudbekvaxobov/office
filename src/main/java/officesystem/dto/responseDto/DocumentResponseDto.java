package officesystem.dto.responseDto;

import lombok.Data;
import officesystem.entity.enums.DocumentStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
public class DocumentResponseDto {
    private UUID id;
    private UUID submittedBy;
    private UUID reviewerId;
    private String fileUrl;
    private Long fileSize;
    private String title;
    private String description;
    private String fileType;
    private DocumentStatus status;
    private LocalDateTime createdAt;
    List<ReviewResponseDto> reviews;
}
