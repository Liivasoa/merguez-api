package mg.msys.merguez_api.group.domain.model;

import java.util.Optional;
import java.util.UUID;

public record GroupSummary(
        UUID id,
        String name,
        Optional<String> description,
        int memberCount,
        int scheduledSessionCount,
        boolean admin) {}
