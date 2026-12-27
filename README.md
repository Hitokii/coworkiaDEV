# Etude de cas : MVP COWORKIA
# PERLOT MAXENCE

Le projet Coworkia consiste à développer une application web permettant de centraliser la gestion des espaces de coworking. Dans le cadre de ce MVP (Minimum Viable Product)

L'application doit permettre aux utilisateurs de consulter les différentes zones, de visualiser les postes disponibles, de réserver un emplacement et de suivre l'occupation des espaces en temps réel ainsi que son historique.

# Installation

## Prérequis

- Java 17 (JDK).
- Node.js 20.11.1 ou supérieur dans la version 20, ou Node.js 22, et npm.
- PostgreSQL accessible localement ou à distance.
- Git. Gradle est fourni par le wrapper du projet.

## 1. Récupérer le projet

```powershell
git clone https://github.com/Hitokii/coworkiaDEV.git
cd coworkiaDEV
```

## 2. Préparer la base de données

Créez une base PostgreSQL vide et utilisez un compte autorisé à créer des schémas et des tables. Depuis la racine du projet, exécutez le script de création. Par exemple, pour une base locale nommée `coworkia` :

```powershell
psql -h localhost -p 5432 -U postgres -d coworkia -v ON_ERROR_STOP=1 -f tables.sql
```

Adaptez l'hôte, le port, l'utilisateur et le nom de la base à votre configuration. Le script crée le schéma `coworkia` et ses tables ; ne le relancez pas sur des tables existantes.

Pour ajouter des données de démonstration **dans une base fraîchement créée**, exécutez ensuite :

```powershell
psql -h localhost -p 5432 -U postgres -d coworkia -v ON_ERROR_STOP=1 -f demo.sql
```

Les identifiants de réservation du script supposent que les tables sont vides. Les mots de passe des utilisateurs de démonstration sont fictifs : créez un compte depuis l'application pour vous connecter.

Les zones de démonstration sont réparties sur les sites `Paris` et `Lyon`. Le tableau de bord permet de filtrer les zones à partir du sélecteur « Site ».

## 3. Configurer et démarrer le backend

Dans `backend`, copiez `.env.example` vers `.env`, puis renseignez les valeurs correspondant à votre base. Par exemple :

```properties
POSTGRES_DB_URL=jdbc:postgresql://localhost:5432/coworkia
spring.datasource.username=<utilisateur>
spring.datasource.password=<mot-de-passe>
JWT_SECRET=<secret-aleatoire-d-au-moins-32-octets>
```

site utilisé pour le secret : https://jwtsecretkeygenerator.com/fr/

Depuis un terminal à la racine du projet :

```powershell
cd backend
.\gradlew.bat bootRun
```

Sur macOS ou Linux, utilisez `./gradlew bootRun`. Le backend écoute par défaut sur `http://localhost:8080`.

## 4. Démarrer le frontend

Dans un autre terminal, depuis la racine du projet :

```powershell
cd frontend
npm ci
npm start
```

Ouvrez `http://localhost:4200/`. Le frontend est configuré pour joindre le backend sur `http://localhost:8080` ; les deux services doivent donc être accessibles depuis le navigateur.


# Outils utilisés 

Spring initialiser
Angular CLI
PostgreSQL
Git
Node
Gradle
DaisyUI (Plugin pour tailwindcss)

## Notice sur l'utilisation de l'IA

Utilisant GitHub Copilot comme IA principale 

Dans ce projet :
- Toute commande est faite main (Angular / Spring)
- La plus part du code est fait main (voir point si dessous)
- *Seulement des demandes de débloquage sur certaines erreurs ont été demandé*


### Contrat d'objectif

étant en contrat d'objectif, je n'ai d'autre choix que de valider l'envoi de l'étude de cas le 27/12/2026

le contenu est "suffisant" pour valider la plus part des points, mais le contenu reste léger, je m'en excuse

ceci explique aussi l'utilisation de daisyUI