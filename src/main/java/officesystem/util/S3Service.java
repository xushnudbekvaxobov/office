package officesystem.util;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;

@Service
@RequiredArgsConstructor
public class S3Service {
    private final S3Client s3Client;
    @Value("${aws.s3.bucket}")
    private String bucket;
    public  void deleteFile(String s3Key) {
     DeleteObjectRequest deleteObjectRequest = DeleteObjectRequest.builder()
             .bucket(bucket)
             .key(s3Key)
             .build();
     s3Client.deleteObject(deleteObjectRequest);
    }
}
