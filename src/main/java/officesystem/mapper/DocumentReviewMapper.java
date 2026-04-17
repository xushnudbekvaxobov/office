package officesystem.mapper;

import officesystem.dto.responseDto.ReviewResponseDto;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DocumentReviewMapper {
    public ReviewResponseDto toDto(String comment, LocalDateTime reviewedAt) {
        ReviewResponseDto reviewResponseDto = new ReviewResponseDto();
        reviewResponseDto.setComment(comment);
        reviewResponseDto.setReviewedAt(reviewedAt);
        return reviewResponseDto;
    }
}
