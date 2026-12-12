package mg.msys.merguez_api.user.application.usecase;

import mg.msys.merguez_api.user.application.command.CreateUserCommand;
import mg.msys.merguez_api.user.application.port.in.CreateUserUseCase;
import mg.msys.merguez_api.user.application.port.out.UserRepository;
import mg.msys.merguez_api.user.application.result.CreateUserResult;
import mg.msys.merguez_api.user.domain.model.User;

public final class CreateUserService implements CreateUserUseCase {

    private final UserRepository userRepository;

    public CreateUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public CreateUserResult execute(CreateUserCommand command) {
        User user = User.create(command.name(), command.photoAddress());
        userRepository.save(user);
        return new CreateUserResult(user.id(), user.name(), user.photoAddress());
    }
}
