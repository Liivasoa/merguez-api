package mg.msys.merguez_api.group.application.port.in;

import mg.msys.merguez_api.group.domain.model.Group;
import mg.msys.merguez_api.group.domain.model.GroupId;

public interface GetGroupUseCase {
    Group execute(GroupId groupId);
}
