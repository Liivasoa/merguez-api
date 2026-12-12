# Créer un utilisateur : adaptateur REST

**Contexte**
Exposer la création d'un utilisateur par l'API sans modifier l'authentification.

**Critères d'acceptation**
Feature: Créer un utilisateur par l'API

1. Création par HTTP
Ref Domain: D1, D3
Scenario: Une requête valide crée un utilisateur
Given une requête de création contenant un nom et éventuellement une adresse de photo de profil
When l'API traite la requête
Then elle crée l'utilisateur et répond avec son identifiant, son nom et son adresse de photo si elle est fournie

2. Requête incomplète
Ref Domain: D2
Scenario: Une requête sans nom est refusée
Given une requête dont le nom est absent, vide ou blanc
When l'API traite la requête
Then elle retourne une erreur de validation
And aucun utilisateur n'est créé

**Notes**
- La photo est une adresse facultative fournie dans la requête ; le téléversement est hors périmètre.
