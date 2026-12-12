package mg.msys.merguez_api.user.adapter.out.persistence.mongo;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import mg.msys.merguez_api.user.domain.model.User;

@Document("users")
record UserDocument(@Id String id, String name, String photoAddress) {

    static UserDocument from(User user) {
        return new UserDocument(
                user.id().value().toString(), user.name(), user.photoAddress().orElse(null));
    }
}
