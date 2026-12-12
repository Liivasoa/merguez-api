# Créer un utilisateur : adaptateur de persistance

**Contexte**
Conserver les informations fonctionnelles de l'utilisateur créé.

**Critères d'acceptation**
Feature: Persister un utilisateur

1. Enregistrement des informations
Ref Domain: D1, D3
Scenario: Les informations de l'utilisateur sont conservées
Given un utilisateur avec son identifiant, son nom et éventuellement son adresse de photo
When l'adaptateur de persistance l'enregistre
Then l'utilisateur enregistré conserve son identifiant, son nom et son adresse de photo si elle est fournie
And il n'a pas de photo si aucune n'a été fournie

**Notes**
- Utiliser la technologie de persistance existante.
