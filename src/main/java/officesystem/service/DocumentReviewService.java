package officesystem.service;

import officesystem.dto.requestDto.ReviewDto;
import org.springframework.stereotype.Service;

@Service
public interface DocumentReviewService {
    void approve(ReviewDto dto, String username);
    void reject(ReviewDto dto,  String username);
}
