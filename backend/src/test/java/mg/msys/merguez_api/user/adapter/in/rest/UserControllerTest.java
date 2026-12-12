package mg.msys.merguez_api.user.adapter.in.rest;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import mg.msys.merguez_api.user.application.command.CreateUserCommand;
import mg.msys.merguez_api.user.application.port.in.CreateUserUseCase;
import mg.msys.merguez_api.user.application.result.CreateUserResult;
import mg.msys.merguez_api.user.domain.model.UserId;

@WebMvcTest(useDefaultFilters = false, includeFilters = @ComponentScan.Filter(
        type = FilterType.REGEX, pattern = "mg\\.msys\\.merguez_api\\.user\\.adapter\\.in\\.rest\\..*"))
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CreateUserUseCase createUserUseCase;

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = "https://example.com/input.jpg")
    void validRequestCreatesUserWithOptionalPhoto(String photoAddress) throws Exception {
        UUID id = UUID.randomUUID();
        String resultPhoto = photoAddress == null ? null : "https://example.com/result.jpg";
        CreateUserCommand command = new CreateUserCommand("Alice", photoAddress);
        when(createUserUseCase.execute(command))
                .thenReturn(new CreateUserResult(new UserId(id), "Created Alice", Optional.ofNullable(resultPhoto)));
        String body = photoAddress == null
                ? "{\"name\":\"Alice\"}"
                : "{\"name\":\"Alice\",\"photoAddress\":\"" + photoAddress + "\"}";

        var response = mockMvc.perform(post("/api/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/v1/users/" + id))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(id.toString()))
                .andExpect(jsonPath("$.name").value("Created Alice"));
        if (resultPhoto == null) {
            response.andExpect(jsonPath("$.photoAddress").doesNotExist());
        } else {
            response.andExpect(jsonPath("$.photoAddress").value(resultPhoto));
        }
        verify(createUserUseCase).execute(command);
        verifyNoMoreInteractions(createUserUseCase);
    }

    @ParameterizedTest
    @ValueSource(strings = {"missing", "empty", "blank"})
    void invalidNameReturnsBadRequestWithoutInvokingUseCase(String invalidName) throws Exception {
        String body = switch (invalidName) {
            case "missing" -> "{}";
            case "empty" -> "{\"name\":\"\"}";
            case "blank" -> "{\"name\":\"   \"}";
            default -> throw new IllegalArgumentException("Unexpected invalid name case: " + invalidName);
        };

        mockMvc.perform(post("/api/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(createUserUseCase);
    }
}
