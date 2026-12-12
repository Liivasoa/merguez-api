package mg.msys.merguez_api.user.application.port.out;

import mg.msys.merguez_api.user.domain.model.User;

public interface UserRepository {
    void save(User user);
}
