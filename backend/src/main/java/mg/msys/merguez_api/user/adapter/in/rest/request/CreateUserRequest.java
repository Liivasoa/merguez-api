package mg.msys.merguez_api.user.adapter.in.rest.request;

import jakarta.validation.constraints.NotBlank;
import mg.msys.merguez_api.user.application.command.CreateUserCommand;

public record CreateUserRequest(@NotBlank String name, String photoAddress) {

    public CreateUserCommand toCommand() {
        return new CreateUserCommand(name, photoAddress);
    }
}
