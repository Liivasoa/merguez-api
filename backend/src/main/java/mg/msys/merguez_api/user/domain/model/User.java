package mg.msys.merguez_api.user.domain.model;

import java.util.Optional;
import java.util.UUID;

public final class User {

    private final UserId id;
    private final String name;
    private final String photoAddress;

    private User(UserId id, String name, String photoAddress) {
        this.id = id;
        this.name = name;
        this.photoAddress = photoAddress;
    }

    public static User create(String name, String photoAddress) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("User name must not be blank");
        }
        return new User(new UserId(UUID.randomUUID()), name, photoAddress);
    }

    public UserId id() {
        return id;
    }

    public String name() {
        return name;
    }

    public Optional<String> photoAddress() {
        return Optional.ofNullable(photoAddress);
    }
}
