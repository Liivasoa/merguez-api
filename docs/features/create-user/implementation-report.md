# Rapport d’implémentation — création d’un utilisateur

## Périmètre et couches

- **Domaine — complété** ([issue](./domain_create-user-issue.md) : D1–D3). Création avec identifiant généré, nom obligatoire et photo facultative; un nom absent, vide ou blanc est refusé. `UserId` préexistait; `User` et ses tests ont été ajoutés.
- **Application — complétée** ([issue](./application_create-user-issue.md) : D1–D2). Le cas d’usage crée, persiste et retourne l’utilisateur; les noms invalides ne sont pas persistés. Commande, résultat, ports, service et tests ajoutés.
- **Adaptateur sortant — complété** ([issue](./adapter_out_create-user-issue.md) : D1, D3). Le dépôt Mongo conserve l’identifiant, le nom et l’adresse photo facultative dans `users`. Adaptateur et test de mapping Mongo ajoutés; aucun test spécifique de persistance utilisateur sur une base Mongo réelle.
- **Adaptateur entrant — complété** ([issue](./adapter_in_create-user-issue.md) : D1–D2). `POST /api/v1/users` valide la requête, invoque le cas d’usage et retourne les champs attendus; une requête invalide reçoit `400` sans invocation. Contrôleur, modèles REST, configuration et tests ajoutés.

Les scénarios déjà satisfaits par les cycles précédents ont été vérifiés sans fabriquer d’échec. Aucune modification d’authentification ou d’autorisation n’a été faite.

## Postman

- [Collection régulière](../../../backend/postman/merguez-api.postman_collection.json) : création avec photo, nom manquant, vide et blanc.
- [Collection E2E](../../../backend/postman/merguez-api-e2e.postman_collection.json) : création sans photo en première étape; l’identifiant retourné devient celui du créateur du groupe.
- Les deux fichiers sont du JSON valide; les requêtes ajoutées utilisent `POST /api/v1/users`, `name` et `photoAddress` conformément au contrat.

## Vérification et commits

- `.\backend\mvnw.cmd -Duser.home=C:\Users\livar -o -Dtest=UserControllerTest,UserWiringTest,CreateUserServiceTest,CreateUserTest,MongoUserRepositoryUnitTest -f backend\pom.xml test` : **18 tests réussis**.
- `.\backend\mvnw.cmd -f backend\pom.xml test` : **BUILD SUCCESS**, 275 tests, 0 échec, 0 erreur, 0 ignoré.
- Validateurs `create-issue` : les quatre issues sont `VALID`; les références `Ref Domain` correspondent à D1–D3. Les deux collections Postman ont été relues par le parseur JSON.
- Commits TDD : domaine `78e1887`, `999ba3a`, `f24ac45`, `87ffc57`, `a328e0c`; application `046dbd9`, `2f23f2c`, `6bf83e2`; persistance `316ec9a`, `6c4fb31`; REST `abcf88c`, `2c0f889`, `534b767`.

## Hypothèses et limites

L’URL `/api/v1/users`, la réponse `201 Created` et l’en-tête `Location` suivent la convention du contrôleur de groupes; l’issue ne fixait pas ces détails. Le nom de propriété `photoAddress` suit les contrats applicatif et domaine. Au démarrage, la branche partait de `main` à `73a169b`; `origin/main` a avancé pendant le travail (`d06a44a`). La branche n’a pas été rebasée ni fusionnée. Aucun test Postman ni test de persistance utilisateur contre MongoDB réel n’a été exécuté.
