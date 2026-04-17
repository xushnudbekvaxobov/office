package officesystem.service.serviceImpl;

import lombok.RequiredArgsConstructor;
import officesystem.dto.requestDto.DocumentFileDto;
import officesystem.dto.responseDto.DocumentResponseDto;
import officesystem.dto.responseDto.PageResponseDto;
import officesystem.entity.DocumentFileEntity;
import officesystem.entity.UserEntity;
import officesystem.exception.AppBadException;
import officesystem.exception.DataNotFoundException;
import officesystem.mapper.DocumentFileMapper;
import officesystem.repository.DocumentFileRepository;
import officesystem.repository.UserRepository;
import officesystem.service.DocumentFileService;
import officesystem.util.S3Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class DocumentFileServiceImpl implements DocumentFileService {
    private final S3Client s3Client;
    private final UserRepository userRepository;
    private final DocumentFileMapper documentFileMapper;
    private final DocumentFileRepository documentFileRepository;
    private final S3Service s3Service;
    @Value("${aws.s3.bucket}")
    private String bucket;
    @Value("${aws.max.file.size}")
    private Long maxFileSize;

    @Override
    @Transactional
    public void upload(DocumentFileDto documentFileDto, MultipartFile file, String username) {
        UserEntity reviewer = userRepository.findById(documentFileDto.getReviewerId()).orElseThrow(() -> new DataNotFoundException("Reviewer not found with id: " + documentFileDto.getReviewerId()));
        UserEntity submittedBy = userRepository.findByEmail(username).orElseThrow(() -> new DataNotFoundException("User not found with email: " + username));
        String key = "documents/" + UUID.randomUUID() + "/" + file.getOriginalFilename();
        validateFile(file);
        try{
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .contentType(file.getContentType())
                    .build();
            s3Client.putObject(putObjectRequest, RequestBody.fromBytes(file.getBytes()));
        } catch (IOException e) {
            throw new AppBadException("Upload File Error to AWS server");
        }
        documentFileRepository.save(documentFileMapper.toEntity(documentFileDto,reviewer,submittedBy, key, getUrl(bucket, key), file.getContentType(), file.getSize(), file.getOriginalFilename()));
    }

    @Override
    public DocumentResponseDto getDocumentById(UUID id) {
        DocumentFileEntity documentFileEntity = documentFileRepository.findById(id).orElseThrow(() -> new DataNotFoundException("File not found with id: " + id));
        return documentFileMapper.toDto(documentFileEntity);
    }

    @Override
    public PageResponseDto<DocumentResponseDto> getMyAllSubmittedDocuments(String username, Pageable pageable) {
       UserEntity userEntity = userRepository.findByEmail(username).orElseThrow(() -> new DataNotFoundException("User not found with email: " + username));
       Page<DocumentFileEntity> documentFileEntityPage =  documentFileRepository.findAllBySubmittedBy(userEntity, pageable);
       List<DocumentResponseDto> documentResponseDto = documentFileEntityPage.stream().map(documentFileMapper::toDto).toList();
        return new PageResponseDto<>(
                documentResponseDto,
                documentFileEntityPage.getNumber(),
                documentFileEntityPage.getSize(),
                documentFileEntityPage.getTotalElements(),
                documentFileEntityPage.getTotalPages(),
                documentFileEntityPage.isLast()
        );
    }

    @Override
    public PageResponseDto<DocumentResponseDto> getMyReviewerDocuments(String username, Pageable pageable) {
        UserEntity userEntity = userRepository.findByEmail(username).orElseThrow(() -> new DataNotFoundException("User not found with email: " + username));
        Page<DocumentFileEntity> documentFileEntityPage =  documentFileRepository.findAllByReviewer(userEntity, pageable);
        List<DocumentResponseDto> documentResponseDto = documentFileEntityPage.stream().map(documentFileMapper::toDto).toList();
        return new PageResponseDto<>(
                documentResponseDto,
                documentFileEntityPage.getNumber(),
                documentFileEntityPage.getSize(),
                documentFileEntityPage.getTotalElements(),
                documentFileEntityPage.getTotalPages(),
                documentFileEntityPage.isLast()
        );
    }
    @Override
    @Transactional
    public void updateMySubmittedDocument(UUID id,  String title, String description, MultipartFile file) {
       validateFile(file);
       DocumentFileEntity documentFileEntity = documentFileRepository.findById(id).orElseThrow(() -> new DataNotFoundException("File not found with id: " + id));
       if (documentFileEntity.getS3Key() != null){
           s3Service.deleteFile(documentFileEntity.getS3Key());
       }
       String key = "documents/" + UUID.randomUUID() + "/" + file.getOriginalFilename();
        try{
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .contentType(file.getContentType())
                    .build();
            s3Client.putObject(putObjectRequest, RequestBody.fromBytes(file.getBytes()));
        } catch (IOException e) {
            throw new AppBadException("Upload File Error to AWS server");
        }
        documentFileMapper.toEntity(documentFileEntity, title, description, key, getUrl(bucket, key), file.getContentType(), file.getSize(), file.getOriginalFilename());
    }

    private String getUrl(String bucket, String key) {
        return "https://" + bucket + ".s3.amazonaws.com/" + key;
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new AppBadException("Uploaded file must not be empty");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            throw new AppBadException("File name is invalid");
        }

        if (file.getSize() > maxFileSize) {
            throw new AppBadException("File size must not exceed 10 MB");
        }

        String lowerFileName = originalFilename.toLowerCase();

        // 🔥 MAIN VALIDATION (extension)
        if (!(lowerFileName.endsWith(".pdf")
                || lowerFileName.endsWith(".png")
                || lowerFileName.endsWith(".jpg")
                || lowerFileName.endsWith(".jpeg")
                || lowerFileName.endsWith(".doc")
                || lowerFileName.endsWith(".docx"))) {
            throw new AppBadException("Invalid file extension");
        }

        // 🔥 OPTIONAL (faqat log uchun)
        String contentType = file.getContentType();
        System.out.println("Content type: " + contentType);
    }
}
