package officesystem.dto.requestDto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginDto {
    @NotBlank(message = "Please provide your email")
    @Email(message = "Please provide a valid email")
    private String email;
    @NotBlank(message = "Please provide your password")
    private String password;
}
