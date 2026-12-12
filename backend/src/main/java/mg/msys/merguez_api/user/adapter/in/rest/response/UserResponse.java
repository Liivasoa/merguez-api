package mg.msys.merguez_api.user.adapter.in.rest.response;

import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonInclude;
import mg.msys.merguez_api.user.application.result.CreateUserResult;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record UserResponse(UUID id, String name, String photoAddress) {

    public static UserResponse from(CreateUserResult result) {
        return new UserResponse(
                result.id().value(),
                result.name(),
                result.photoAddress().orElse(null));
    }
}
