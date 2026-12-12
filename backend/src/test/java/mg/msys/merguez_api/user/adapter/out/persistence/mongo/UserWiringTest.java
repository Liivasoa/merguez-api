package mg.msys.merguez_api.user.adapter.out.persistence.mongo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

import mg.msys.merguez_api.user.application.command.CreateUserCommand;
import mg.msys.merguez_api.user.application.port.in.CreateUserUseCase;
import mg.msys.merguez_api.user.application.port.out.UserRepository;
import mg.msys.merguez_api.user.application.usecase.CreateUserService;

class UserWiringTest {

    @Test
    void springWiresRealCreateUserServiceThroughMongoUserRepository() {
        SpringDataUserRepository springRepository = mock(SpringDataUserRepository.class);
        try (AnnotationConfigApplicationContext context = new AnnotationConfigApplicationContext()) {
            context.registerBean(SpringDataUserRepository.class, () -> springRepository);
            context.scan("mg.msys.merguez_api.user");
            context.refresh();

            assertInstanceOf(MongoUserRepository.class, context.getBean(UserRepository.class));
            CreateUserUseCase useCase = context.getBean(CreateUserUseCase.class);
            assertInstanceOf(CreateUserService.class, useCase);
            var result = useCase.execute(new CreateUserCommand("Alice", "https://example.com/alice.jpg"));

            ArgumentCaptor<UserDocument> document = ArgumentCaptor.forClass(UserDocument.class);
            verify(springRepository).save(document.capture());
            assertNotNull(result.id().value());
            assertEquals("Alice", result.name());
            assertEquals("https://example.com/alice.jpg", result.photoAddress().orElseThrow());
            assertEquals(result.id().value().toString(), document.getValue().id());
            assertEquals(result.name(), document.getValue().name());
            assertEquals(result.photoAddress().orElseThrow(), document.getValue().photoAddress());
        }
    }
}
