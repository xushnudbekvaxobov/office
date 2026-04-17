package officesystem.dto.requestDto;


import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class DocumentFileDto {
    @NotNull(message = "Please create a reviewer")
    private UUID reviewerId;
    private String title;
    private String description;
}
