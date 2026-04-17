package officesystem.service.serviceImpl;

import lombok.RequiredArgsConstructor;
import officesystem.dto.requestDto.ReviewDto;
import officesystem.entity.DocumentFileEntity;
import officesystem.entity.DocumentReviewEntity;
import officesystem.entity.UserEntity;
import officesystem.entity.enums.DocumentStatus;
import officesystem.entity.enums.ReviewAction;
import officesystem.exception.AppBadException;
import officesystem.repository.DocumentFileRepository;
import officesystem.repository.DocumentReviewRepository;
import officesystem.repository.UserRepository;
import officesystem.service.DocumentReviewService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DocumentReviewServiceImpl implements DocumentReviewService {

    private final DocumentFileRepository documentFileRepository;
    private final UserRepository userRepository;
    private final DocumentReviewRepository documentReviewRepository;

    @Override
    @Transactional
    public void approve(ReviewDto dto, String username) {
       UserEntity userEntity = userRepository.findByEmail(username).orElseThrow(() -> new AppBadException("User not found"));
       DocumentFileEntity documentFileEntity = documentFileRepository.findByIdAndReviewer_Email(dto.getDocumentId(), username).orElseThrow(() -> new AppBadException("Document not found"));
        if (DocumentStatus.APPROVED.equals(documentFileEntity.getStatus())) {
            throw new AppBadException("Document has already been approved");
        }
       documentFileEntity.setStatus(DocumentStatus.APPROVED);
       documentFileRepository.save(documentFileEntity);
       DocumentReviewEntity  documentReviewEntity = new DocumentReviewEntity();
       documentReviewEntity.setDocumentFile(documentFileEntity);
       documentReviewEntity.setReviewer(userEntity);
       documentReviewEntity.setComment(dto.getComment());
       documentReviewEntity.setReviewAction(ReviewAction.APPROVED);
       documentReviewRepository.save(documentReviewEntity);
    }

    @Override
    @Transactional
    public void reject(ReviewDto dto,  String username) {
        UserEntity userEntity = userRepository.findByEmail(username).orElseThrow(() -> new AppBadException("User not found"));
        DocumentFileEntity documentFileEntity = documentFileRepository.findByIdAndReviewer_Email(dto.getDocumentId(), username).orElseThrow(() -> new AppBadException("Document not found"));
        if (DocumentStatus.APPROVED.equals(documentFileEntity.getStatus())) {
            throw new AppBadException("Document has already been approved");
        }
        documentFileEntity.setStatus(DocumentStatus.REJECTED);
        documentFileRepository.save(documentFileEntity);
        DocumentReviewEntity  documentReviewEntity = new DocumentReviewEntity();
        documentReviewEntity.setDocumentFile(documentFileEntity);
        documentReviewEntity.setReviewer(userEntity);
        documentReviewEntity.setComment(dto.getComment());
        documentReviewEntity.setReviewAction(ReviewAction.REJECTED);
        documentReviewRepository.save(documentReviewEntity);
    }

}
