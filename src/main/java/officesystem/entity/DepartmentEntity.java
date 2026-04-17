package officesystem.entity;

import jakarta.persistence.*;
import lombok.*;
import officesystem.entity.enums.Status;

@Entity
@Table(name = "departments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DepartmentEntity extends BaseEntity {
    @Column(name = "name", nullable = false, unique = true, length = 150)
    private String name;
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Status status;
}
