package mg.msys.merguez_api.user.domain.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class CreateUserTest {

    @Test
    @DisplayName("A user is created with a name and a photo address")
    void userIsCreatedWithNameAndPhotoAddress() {
        String name = "Alice";
        String photoAddress = "https://example.com/alice.jpg";

        User user = User.create(name, photoAddress);

        assertNotNull(user.id());
        assertNotNull(user.id().value());
        assertEquals(name, user.name());
        assertEquals(Optional.of(photoAddress), user.photoAddress());
    }

    @Test
    @DisplayName("A user is created with a name and no photo address")
    void userIsCreatedWithNameAndNoPhotoAddress() {
        String name = "Alice";

        User user = User.create(name, null);

        assertNotNull(user.id());
        assertNotNull(user.id().value());
        assertEquals(name, user.name());
        assertEquals(Optional.empty(), user.photoAddress());
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {" ", " \t\n "})
    @DisplayName("User creation is refused when the name is missing, empty, or blank")
    void userCreationIsRefusedWhenNameIsMissingEmptyOrBlank(String name) {
        assertThrows(RuntimeException.class, () -> User.create(name, "https://example.com/alice.jpg"));
    }
}
