package officesystem.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import officesystem.dto.requestDto.ReviewDto;
import officesystem.dto.responseDto.ApiResponse;
import officesystem.service.DocumentReviewService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/document/reviews")
public class DocumentReviewController {
    private final DocumentReviewService documentReviewService;

    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    @PostMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<Void>> approveDocument(
            @PathVariable UUID id,
            @Valid @RequestBody ReviewDto reviewDto,
            Authentication authentication
    ) {
        documentReviewService.approve(reviewDto, authentication.getName());
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ApiResponse<>(true, "successfully", null, 200));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    @PostMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<Void>> rejectDocument(
            @PathVariable UUID id,
            @Valid @RequestBody ReviewDto reviewDto,
            Authentication authentication
    ) {
        documentReviewService.reject(reviewDto, authentication.getName());
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ApiResponse<>(true, "successfully", null, 200));
    }
}

