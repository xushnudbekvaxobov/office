package officesystem.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import officesystem.dto.requestDto.DocumentFileDto;
import officesystem.dto.responseDto.ApiResponse;
import officesystem.dto.responseDto.DocumentResponseDto;
import officesystem.dto.responseDto.PageResponseDto;
import officesystem.service.DocumentFileService;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/documents")
public class DocumentFileController {
    private final DocumentFileService documentFileService;

    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> uploadDocument(
            @Valid @ModelAttribute DocumentFileDto documentFileDto,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) {
        documentFileService.upload(documentFileDto, file, authentication.getName());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new ApiResponse<>(true, "successfully", null, 201));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DocumentResponseDto>> getDocumentById(@PathVariable UUID id) {
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ApiResponse<>(true, "successfully", documentFileService.getDocumentById(id), 200));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<PageResponseDto<DocumentResponseDto>>> getMySubmittedDocuments(
            Authentication authentication,
            Pageable pageable
    ) {
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ApiResponse<>(true, "successfully", documentFileService.getMyAllSubmittedDocuments(authentication.getName(), pageable), 200));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    @GetMapping("/reviewer")
    public ResponseEntity<ApiResponse<PageResponseDto<DocumentResponseDto>>> getReviewerDocuments(
            Authentication authentication,
            Pageable pageable
    ) {
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ApiResponse<>(true, "successfully", documentFileService.getMyReviewerDocuments(authentication.getName(), pageable), 200));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> updateMySubmittedDocument(
            @PathVariable UUID id,
            @RequestParam String title,
            @RequestParam String description,
            @RequestPart("file") MultipartFile file
    ) {
        documentFileService.updateMySubmittedDocument(id, title, description, file);
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ApiResponse<>(true, "successfully", null, 200));
    }
}

