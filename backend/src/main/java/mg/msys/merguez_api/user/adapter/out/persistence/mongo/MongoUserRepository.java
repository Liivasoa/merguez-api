package mg.msys.merguez_api.user.adapter.out.persistence.mongo;

import org.springframework.stereotype.Repository;

import mg.msys.merguez_api.user.application.port.out.UserRepository;
import mg.msys.merguez_api.user.domain.model.User;

@Repository
class MongoUserRepository implements UserRepository {

    private final SpringDataUserRepository repository;

    MongoUserRepository(SpringDataUserRepository repository) {
        this.repository = repository;
    }

    @Override
    public void save(User user) {
        repository.save(UserDocument.from(user));
    }
}
