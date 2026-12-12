package mg.msys.merguez_api.user.application.port.in;

import mg.msys.merguez_api.user.application.command.CreateUserCommand;
import mg.msys.merguez_api.user.application.result.CreateUserResult;

public interface CreateUserUseCase {
    CreateUserResult execute(CreateUserCommand command);
}
