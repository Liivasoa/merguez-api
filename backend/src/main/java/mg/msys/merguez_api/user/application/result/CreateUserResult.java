package mg.msys.merguez_api.user.application.result;

import java.util.Optional;

import mg.msys.merguez_api.user.domain.model.UserId;

public record CreateUserResult(UserId id, String name, Optional<String> photoAddress) {
}
