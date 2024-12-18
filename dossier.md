# Dossier
> Lees <https://github.com/adam-p/markdown-here/wiki/Markdown-Cheatsheet> om te weten hoe een Markdown-bestand opgemaakt moet worden.
> Verwijder alle instructies (lijnen die starten met >).

- Student: Youri De Keersmaecker
- Studentennummer: 202301319
- E-mailadres: youri.dekeersmaecker@student.hogent.be
- Demo: <DEMO_LINK_HIER>
- GitHub-repository: https://github.com/HOGENT-frontendweb/frontendweb-2425-YouriDeKeersmaecker
- Web Services:
  - Online versie: https://github.com/HOGENT-frontendweb/frontendweb-2425-YouriDeKeersmaecker

## Logingegevens

### Lokaal

#### Admin
- Gebruikersnaam/e-mailadres: youri.dekeersmaecker@student.hogent.be
- Wachtwoord: 12345678

#### Authorized
- Gebruikersnaam/e-mailadres: youri.dekeersmaecke@student.hogent.be
- Wachtwoord: 12345678

### Online

#### Admin
- Gebruikersnaam/e-mailadres: youri.dekeersmaecker@student.hogent.be
- Wachtwoord: 12345678

#### Authorized
- Gebruikersnaam/e-mailadres: youri.dekeersmaecke@student.hogent.be
- Wachtwoord: 12345678


## Projectbeschrijving

De bedoeling van mijn project is een dat een user (explorer) informatie kan raadplegen en updaten van systemen en hun entiteiten (stars, resources, planets).
De explorer is een soort wetenschapper dat met zijn ruimteschip over verschillende systemen reist en daar onderzoek kan doen. Daarna kan hij data toevoegen op basis van wat hij gevonden heeft bv. water op een bepaalde planeet gevonden. Daarnaast als hij specifiek onderzoek wilt doen over een specifiek soort sterren kan hij de locaties van dat soort sterren opzoeken en dat naar daar gaan (filtering in front end). 
![alt text](/garbage/ERD.png)

## API calls

# API Calls Overview

## Explorer
- **GET /explorers** - Get all explorers
- **GET /explorers/{id}** - Get explorer by ID
- **POST /explorers** - Create a new explorer
- **PUT /explorers/{id}** - Update an existing explorer by ID
- **DELETE /explorers/{id}** - Delete an explorer by ID

## System
- **GET /systems** - Get all systems
- **GET /systems/{id}** - Get system by ID
- **POST /systems** - Create a new system
- **PUT /systems/{id}** - Update an existing system by ID
- **DELETE /systems/{id}** - Delete a system by ID

## Planet
- **GET /planets** - Get all planets
- **GET /planets/{id}** - Get planet by ID
- **POST /planets** - Create a new planet
- **PUT /planets/{id}** - Update an existing planet by ID
- **DELETE /planets/{id}** - Delete a planet by ID

## Star
- **GET /stars** - Get all stars
- **GET /stars/{id}** - Get star by ID
- **POST /stars** - Create a new star
- **PUT /stars/{id}** - Update an existing star by ID
- **DELETE /stars/{id}** - Delete a star by ID

## Resource
- **GET /resources** - Get all resources
- **GET /resources/{id}** - Get resource by ID
- **POST /resources** - Create a new resource
- **PUT /resources/{id}** - Update an existing resource by ID
- **DELETE /resources/{id}** - Delete a resource by ID

lokaal apidoc: http://localhost:9000 of in /doc/index.html


## Behaalde minimumvereisten

### Web Services

#### Datalaag

- [x] voldoende complex en correct (meer dan één tabel (naast de user tabel), tabellen bevatten meerdere kolommen, 2 een-op-veel of veel-op-veel relaties)
- [x] één module beheert de connectie + connectie wordt gesloten bij sluiten server
- [x] heeft migraties - indien van toepassing
- [x] heeft seeds

#### Repositorylaag

- [x] definieert één repository per entiteit - indien van toepassing
- [x] mapt OO-rijke data naar relationele tabellen en vice versa - indien van toepassing
- [x] er worden kindrelaties opgevraagd (m.b.v. JOINs) - indien van toepassing

#### Servicelaag met een zekere complexiteit

- [x] bevat alle domeinlogica
- [x] er wordt gerelateerde data uit meerdere tabellen opgevraagd
- [x] bevat geen services voor entiteiten die geen zin hebben zonder hun ouder (bv. tussentabellen)
- [x] bevat geen SQL-queries of databank-gerelateerde code

#### REST-laag

- [x] meerdere routes met invoervalidatie
- [x] meerdere entiteiten met alle CRUD-operaties
- [x] degelijke foutboodschappen
- [X] volgt de conventies van een RESTful API
- [x] bevat geen domeinlogica
- [x] geen API calls voor entiteiten die geen zin hebben zonder hun ouder (bv. tussentabellen)
- [x] degelijke autorisatie/authenticatie op alle routes

#### Algemeen

- [x] er is een minimum aan logging en configuratie voorzien
- [x] een aantal niet-triviale én werkende integratietesten (min. 1 entiteit in REST-laag >= 90% coverage, naast de user testen)
- [x] node_modules, .env, productiecredentials... werden niet gepushed op GitHub
- [x] minstens één extra technologie die we niet gezien hebben in de les
- [x] maakt gebruik van de laatste ES-features (async/await, object destructuring, spread operator...)
- [x] de applicatie start zonder problemen op gebruikmakend van de instructies in de README
- [x] de API draait online
- [x] duidelijke en volledige README.md
- [x] er werden voldoende (kleine) commits gemaakt
- [ ] volledig en tijdig ingediend dossier

## Projectstructuur

### Web Services

> Hoe heb je jouw applicatie gestructureerd (mappen, design patterns...)?
Ik heb dezelfde structuur als het voorbeeld van in de lessen. 

- Tests are located in the `/__test__` directory.
- Configuration files, such as `tsconfig` and `jest.config.ts`, are found in the root folder.
- API documentation is generated in the `/doc` folder.
- The `src` folder contains the core functionality of the API:
  - `core` includes all essential central functionalities.
  - `data` handles database-related operations.
  - `rest` processes incoming HTTP requests.
  - `service` communicates with the database via Prisma to retrieve and modify data.

## Extra technologie

### Web Services

APIdoc https://www.npmjs.com/package/apidoc

De apidoc html word statisch meegegeven elke keer dat de pagina word opgevraagd. Deze word elke keer gegenereerd bij het uitvoeren van yarn start:dev. De apidoc vraagt ook om authenticatie.

## Gekende bugs

### Web Services

Er zijn geen gekende bugs in de api.

## Reflectie

Het was moeilijk om te volgen, en veel zelf uitzoeken.
Maar uiteindelijk was het super leerrijk, en zou ik dit olod zeker in de opleiding houden. ik denk dat dit zeker een nodige skill is om te hebben (een api structuur een beetje kennen) in het professionele IT leven.


Als ik iets zou toevoegen aan de cursus, dan zou het een extra les zijn voor de backend-studenten, zodat zij de eerste (paar) les(sen) samen met de front-end studenten zouden volgen. Dit zou een beter idee geven van het doel en hoe de api gebruikt zou kunnen worden. Dit was voor mij als backend-only student heel vaag en abstract in het begin zelf als was eer een beetje uitleg over gegeven.