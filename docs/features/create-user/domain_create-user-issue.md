# Créer un utilisateur : domaine

**Contexte**
Un utilisateur possède un identifiant, un nom obligatoire et, éventuellement, une photo de profil pour les fonctionnalités de l'API.

**Couverture des règles**
| Règle | Couverture |
|---|---|
| Créer un utilisateur avec un identifiant et un nom | D1, D3 |
| Le nom est obligatoire | D2 |
| La photo de profil est facultative | D1, D3 |
| Ne pas modifier l'authentification | Notes |

**Critères d'acceptation**
Feature: Créer un utilisateur

1. Création d'un utilisateur (D1)
Scenario: Un utilisateur est créé avec son nom et sa photo
Given un nom et une adresse de photo de profil renseignés
When un utilisateur est créé
Then il possède un identifiant
And il possède le nom et l'adresse de photo fournis

2. Nom obligatoire (D2)
Scenario: Un utilisateur ne peut pas être créé sans nom
Given un nom absent, vide ou composé uniquement d'espaces
When un utilisateur est créé
Then la création est refusée

3. Création sans photo (D3)
Scenario: Un utilisateur est créé sans photo de profil
Given un nom renseigné et aucune photo de profil
When un utilisateur est créé
Then il possède un identifiant et le nom fourni
And il n'a pas de photo de profil

**Notes**
- La photo est représentée par une adresse ; son téléversement et le contrôle de son contenu sont hors périmètre.
- L'identifiant est généré par l'API. L'authentification et l'autorisation ne sont pas modifiées.
