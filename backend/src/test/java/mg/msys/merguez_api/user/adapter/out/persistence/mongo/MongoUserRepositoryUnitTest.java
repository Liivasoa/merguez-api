package mg.msys.merguez_api.user.adapter.out.persistence.mongo;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import org.bson.Document;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.mongodb.core.convert.MappingMongoConverter;
import org.springframework.data.mongodb.core.convert.NoOpDbRefResolver;
import org.springframework.data.mongodb.core.mapping.MongoMappingContext;

import mg.msys.merguez_api.user.application.port.out.UserRepository;
import mg.msys.merguez_api.user.domain.model.User;

class MongoUserRepositoryUnitTest {

    @Test
    @DisplayName("Saving users preserves their identifiers, names, and optional photo addresses")
    void savingUsersPreservesIdentifiersNamesAndOptionalPhotoAddresses() {
        SpringDataUserRepository springRepository = mock(SpringDataUserRepository.class);
        UserRepository repository = new MongoUserRepository(springRepository);
        User withPhoto = User.create("Alice", "https://example.com/alice.jpg");
        User withoutPhoto = User.create("Bob", null);

        repository.save(withPhoto);
        repository.save(withoutPhoto);

        ArgumentCaptor<UserDocument> documents = ArgumentCaptor.forClass(UserDocument.class);
        verify(springRepository, times(2)).save(documents.capture());
        MongoMappingContext context = new MongoMappingContext();
        context.afterPropertiesSet();
        MappingMongoConverter converter = new MappingMongoConverter(NoOpDbRefResolver.INSTANCE, context);
        converter.afterPropertiesSet();
        Document savedWithPhoto = new Document();
        Document savedWithoutPhoto = new Document();
        converter.write(documents.getAllValues().get(0), savedWithPhoto);
        converter.write(documents.getAllValues().get(1), savedWithoutPhoto);

        assertAll(
                () -> assertEquals(withPhoto.id().value().toString(), savedWithPhoto.get("_id")),
                () -> assertEquals(withPhoto.name(), savedWithPhoto.get("name")),
                () -> assertEquals(withPhoto.photoAddress().orElseThrow(), savedWithPhoto.get("photoAddress")),
                () -> assertEquals(withoutPhoto.id().value().toString(), savedWithoutPhoto.get("_id")),
                () -> assertEquals(withoutPhoto.name(), savedWithoutPhoto.get("name")),
                () -> assertNull(savedWithoutPhoto.get("photoAddress")));
    }
}
