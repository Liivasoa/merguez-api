package mg.msys.merguez_api.user.configuration;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import mg.msys.merguez_api.user.application.port.in.CreateUserUseCase;
import mg.msys.merguez_api.user.application.port.out.UserRepository;
import mg.msys.merguez_api.user.application.usecase.CreateUserService;

@Configuration
public class UserConfiguration {

    @Bean
    CreateUserUseCase createUserUseCase(UserRepository userRepository) {
        return new CreateUserService(userRepository);
    }
}
