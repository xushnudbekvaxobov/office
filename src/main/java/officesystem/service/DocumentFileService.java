package officesystem.service;

import officesystem.dto.requestDto.DocumentFileDto;
import officesystem.dto.responseDto.DocumentResponseDto;
import officesystem.dto.responseDto.PageResponseDto;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Service
public interface DocumentFileService {
    void upload(DocumentFileDto documentFileDto, MultipartFile file, String username);
    DocumentResponseDto getDocumentById(UUID id);
    PageResponseDto<DocumentResponseDto> getMyAllSubmittedDocuments(String username, Pageable pageable);
    PageResponseDto<DocumentResponseDto> getMyReviewerDocuments(String username, Pageable pageable);
    void updateMySubmittedDocument(UUID id, String title, String description, MultipartFile file);

}
