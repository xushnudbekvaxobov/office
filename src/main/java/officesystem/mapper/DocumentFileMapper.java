package officesystem.mapper;

import officesystem.dto.requestDto.DocumentFileDto;
import officesystem.dto.responseDto.DocumentResponseDto;
import officesystem.entity.DocumentFileEntity;
import officesystem.entity.UserEntity;
import officesystem.entity.enums.DocumentStatus;
import org.springframework.stereotype.Component;

@Component
public class DocumentFileMapper {
    private final DocumentReviewMapper documentReviewMapper;

    public DocumentFileMapper(DocumentReviewMapper documentReviewMapper) {
        this.documentReviewMapper = documentReviewMapper;
    }

    public DocumentFileEntity toEntity(DocumentFileDto documentFileDto, UserEntity reviewer, UserEntity submittedBy, String s3Key, String fileUrl, String fileType, Long fileSize, String originalFileName) {
        DocumentFileEntity documentFileEntity = new DocumentFileEntity();
        documentFileEntity.setTitle(documentFileDto.getTitle());
        documentFileEntity.setDescription(documentFileDto.getDescription());
        documentFileEntity.setReviewer(reviewer);
        documentFileEntity.setSubmittedBy(submittedBy);
        documentFileEntity.setS3Key(s3Key);
        documentFileEntity.setFileUrl(fileUrl);
        documentFileEntity.setFileType(fileType);
        documentFileEntity.setFileSize(fileSize);
        documentFileEntity.setOriginalName(originalFileName);
        documentFileEntity.setStatus(DocumentStatus.PENDING);
        return documentFileEntity;
    }
    public DocumentFileEntity toEntity(DocumentFileEntity documentFileEntity, String title,String description, String s3Key, String fileUrl, String fileType, Long fileSize, String originalFileName) {
        documentFileEntity.setTitle(title);
        documentFileEntity.setDescription(description);
        documentFileEntity.setS3Key(s3Key);
        documentFileEntity.setFileUrl(fileUrl);
        documentFileEntity.setFileType(fileType);
        documentFileEntity.setFileSize(fileSize);
        documentFileEntity.setOriginalName(originalFileName);
        documentFileEntity.setStatus(DocumentStatus.PENDING);
        return documentFileEntity;
    }

    public DocumentResponseDto toDto(DocumentFileEntity documentFileEntity) {
      DocumentResponseDto documentResponseDto = new DocumentResponseDto();
      documentResponseDto.setId(documentFileEntity.getId());
      documentResponseDto.setTitle(documentFileEntity.getTitle());
      documentResponseDto.setDescription(documentFileEntity.getDescription());
      documentResponseDto.setReviewerId(documentFileEntity.getReviewer().getId());
      documentResponseDto.setSubmittedBy(documentFileEntity.getSubmittedBy().getId());
      documentResponseDto.setFileUrl(documentFileEntity.getFileUrl());
      documentResponseDto.setFileType(documentFileEntity.getFileType());
      documentResponseDto.setFileSize(documentFileEntity.getFileSize());
      documentResponseDto.setStatus(documentFileEntity.getStatus());
      documentResponseDto.setCreatedAt(documentFileEntity.getCreatedAt());
      documentResponseDto.setReviews(documentFileEntity.getReviews().stream().map(review -> documentReviewMapper.toDto(review.getComment(), review.getReviewedAt())).toList());
      return documentResponseDto;
    }
}
