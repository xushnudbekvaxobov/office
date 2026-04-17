package officesystem.service.serviceImpl;

import lombok.RequiredArgsConstructor;
import officesystem.dto.requestDto.LoginDto;
import officesystem.dto.requestDto.UserDto;
import officesystem.dto.requestDto.UserUpdateDto;
import officesystem.dto.responseDto.LoginResponseDto;
import officesystem.dto.responseDto.PageResponseDto;
import officesystem.dto.responseDto.UserResponseDto;
import officesystem.entity.DepartmentEntity;
import officesystem.entity.UserEntity;
import officesystem.entity.enums.Status;
import officesystem.exception.AppBadException;
import officesystem.exception.DataNotFoundException;
import officesystem.exception.NotAcceptableException;
import officesystem.jwt.JwtService;
import officesystem.mapper.UserMapper;
import officesystem.repository.DepartmentRepository;
import officesystem.repository.UserRepository;
import officesystem.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService, UserDetailsService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final BCryptPasswordEncoder bCryptPasswordEncoder;
    private final JwtService jwtService;
    private final DepartmentRepository departmentRepository;

    @Override
    public  UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByEmail(username)
                .filter(user -> user.getStatus() != Status.DELETED)
                .orElseThrow(() -> new DataNotFoundException("User not found with email: " + username));
    }

    @Override
    public void register(UserDto dto) {
       Optional<UserEntity> userEntity = userRepository.findByEmail(dto.getEmail());
       if (userEntity.isPresent()) {
           throw new AppBadException("User already exists with email: " + dto.getEmail());
       }
       DepartmentEntity departmentEntity = departmentRepository.findByName(dto.getDepartment()).orElseThrow(() -> new AppBadException("Department not found: "  + dto.getDepartment()));
       userRepository.save(userMapper.toEntity(dto, departmentEntity));
    }

    @Override
    public LoginResponseDto login(LoginDto dto) {
        UserEntity userEntity = userRepository.findByEmail(dto.getEmail()).orElseThrow(() -> new AppBadException("User not found with email: " + dto.getEmail()));
        if (userEntity.getStatus().equals(Status.DELETED)) {
            throw new NotAcceptableException("User has been deleted");
        }
        if (!bCryptPasswordEncoder.matches(dto.getPassword(), userEntity.getPassword())) {
            throw new NotAcceptableException("Your password is incorrect");
        }
        return new LoginResponseDto(jwtService.generateAccessToken(userEntity), userMapper.toDto(userEntity));
    }

    @Override
    public UserResponseDto updateCurrentUser(UserUpdateDto dto, String email) {
        UserEntity userEntity = userRepository.findByEmail(email).orElseThrow(() -> new DataNotFoundException("User not found with email: " + email));
        userMapper.toEntity(dto, userEntity);
       UserEntity savedUser =  userRepository.save(userEntity);
       return userMapper.toDto(savedUser);
    }

    @Override
    public UserResponseDto updateUser(UUID id, UserUpdateDto dto) {
        UserEntity userEntity = userRepository.findById(id).orElseThrow(() -> new DataNotFoundException("User not found with id: " + id));
        userMapper.toEntity(dto, userEntity);
        UserEntity savedUser = userRepository.save(userEntity);
       return userMapper.toDto(savedUser);
    }

    @Override
    public void delete(UUID uuid) {
      UserEntity userEntity = userRepository.findById(uuid).orElseThrow(() -> new DataNotFoundException("User not found with id: " + uuid));
      userEntity.setStatus(Status.DELETED);
      userRepository.save(userEntity);
    }

    @Override
    public PageResponseDto<UserResponseDto> getAllUsers(Status status, Pageable pageable) {
        Page<UserEntity> userPage = userRepository.findAllByStatus(status, pageable);
        List<UserResponseDto> userResponseDtoList = userPage.stream().map(userMapper::toDto).toList();
        return new PageResponseDto<>(userResponseDtoList, userPage.getNumber(), userPage.getSize(), userPage.getTotalElements(), userPage.getTotalPages(), userPage.isLast());
    }

    @Override
    public UserResponseDto getUserById(UUID id) {
       UserEntity userEntity = userRepository.findById(id).orElseThrow(() -> new DataNotFoundException("User not found with id: " + id));
       return userMapper.toDto(userEntity);
    }

    @Override
    public Long getUsersCount() {
        return userRepository.count();
    }
}
