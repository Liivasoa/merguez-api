package mg.msys.merguez_api.user.application.usecase;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

import mg.msys.merguez_api.user.application.command.CreateUserCommand;
import mg.msys.merguez_api.user.application.port.out.UserRepository;
import mg.msys.merguez_api.user.domain.model.User;

class CreateUserServiceTest {

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = "https://example.com/alice.jpg")
    void useCaseCreatesPersistsAndReturnsUserWithOptionalPhotoAddress(String photoAddress) {
        String name = "Alice";
        InMemoryUserRepository repository = new InMemoryUserRepository();
        CreateUserService useCase = new CreateUserService(repository);

        var result = useCase.execute(new CreateUserCommand(name, photoAddress));

        assertNotNull(result.id());
        assertNotNull(result.id().value());
        assertEquals(name, result.name());
        assertEquals(Optional.ofNullable(photoAddress), result.photoAddress());
        assertEquals(1, repository.saved.size());

        User persistedUser = repository.saved.getFirst();
        assertEquals(result.id(), persistedUser.id());
        assertEquals(result.name(), persistedUser.name());
        assertEquals(result.photoAddress(), persistedUser.photoAddress());
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = " ")
    void useCaseRefusesMissingEmptyOrBlankNameWithoutPersisting(String name) {
        InMemoryUserRepository repository = new InMemoryUserRepository();
        CreateUserService useCase = new CreateUserService(repository);

        assertThrows(RuntimeException.class, () -> useCase.execute(new CreateUserCommand(name, null)));
        assertTrue(repository.saved.isEmpty());
    }

    private static class InMemoryUserRepository implements UserRepository {

        private final List<User> saved = new ArrayList<>();

        @Override
        public void save(User user) {
            saved.add(user);
        }
    }
}
