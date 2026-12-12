# Créer un utilisateur : application

**Contexte**
Orchestrer la création et la persistance d'un utilisateur à partir de son nom et de sa photo de profil facultative.

**Critères d'acceptation**
Feature: Créer un utilisateur par le cas d'usage

1. Création et persistance
Ref Domain: D1, D3
Scenario: Une demande valide retourne l'utilisateur créé
Given une demande contenant un nom et éventuellement une adresse de photo de profil
When le cas d'usage de création est exécuté
Then un utilisateur avec un nouvel identifiant est créé et persisté
And le résultat contient son identifiant, son nom et son adresse de photo si elle est fournie

2. Refus d'un nom manquant
Ref Domain: D2
Scenario: Une demande incomplète est refusée
Given une demande dont le nom est absent, vide ou blanc
When le cas d'usage de création est exécuté
Then la demande est refusée
And aucun utilisateur n'est persisté

**Notes**
- L'authentification et l'autorisation sont hors périmètre.
