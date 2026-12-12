package mg.msys.merguez_api.user.domain.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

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
}
