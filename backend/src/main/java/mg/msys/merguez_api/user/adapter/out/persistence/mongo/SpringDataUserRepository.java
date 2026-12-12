package mg.msys.merguez_api.user.adapter.out.persistence.mongo;

import org.springframework.data.mongodb.repository.MongoRepository;

interface SpringDataUserRepository extends MongoRepository<UserDocument, String> {
}
