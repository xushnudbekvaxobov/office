package officesystem.dto.responseDto;

import lombok.*;
import officesystem.entity.enums.Status;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class DepartmentResponseDto {
    private String name;
    private Status status;
}
