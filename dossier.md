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

- Gebruikersnaam/e-mailadres: youri.dekeersmaecker@student.hogent.be
- Wachtwoord: 12345678

### Online

- Gebruikersnaam/e-mailadres: youri.dekeersmaecker@student.hogent.be
- Wachtwoord: 12345678

## Projectbeschrijving

> Omschrijf hier duidelijk waarover jouw project gaat. Voeg een domeinmodel (of EERD) toe om jouw entiteiten te verduidelijken.
De bedoeling van mijn project is een dat een user (explorer) informatie kan raadplegen en updaten van systemen en hun entiteiten (stars, resources, planets).
De explorer is een soort wetenschapper dat met zijn ruimteschip over verschillende systemen reist en daar onderzoek kan doen. Daarna kan hij data toevoegen op basis van wat hij gevonden heeft bv. water op een bepaalde planeet gevonden. Daarnaast als hij specifiek onderzoek wilt doen over een specifiek soort sterren kan hij de locaties van dat soort sterren opzoeken en dat naar daar gaan (filtering in front end). 


## API calls

> Maak hier een oplijsting van alle API cals in jouw applicatie. Groepeer dit per entiteit. Hieronder een voorbeeld.
> Dit is weinig zinvol indien je enkel Front-end Web Development volgt, verwijder dan deze sectie.
> Indien je als extra Swagger koos, dan voeg je hier een link toe naar jouw online documentatie. Swagger geeft nl. exact (en nog veel meer) wat je hieronder moet schrijven.

lokaal apidoc: http://localhost:9000 
apidoc publiek gezet voor demo: 

## Behaalde minimumvereisten

> Duid per vak aan welke minimumvereisten je denkt behaald te hebben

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
- [ ] een aantal niet-triviale én werkende integratietesten (min. 1 entiteit in REST-laag >= 90% coverage, naast de user testen)
- [x] node_modules, .env, productiecredentials... werden niet gepushed op GitHub
- [x] minstens één extra technologie die we niet gezien hebben in de les
- [x] maakt gebruik van de laatste ES-features (async/await, object destructuring, spread operator...)
- [ ] de applicatie start zonder problemen op gebruikmakend van de instructies in de README
- [x] de API draait online
- [ ] duidelijke en volledige README.md
- [x] er werden voldoende (kleine) commits gemaakt
- [ ] volledig en tijdig ingediend dossier

## Projectstructuur

### Web Services

> Hoe heb je jouw applicatie gestructureerd (mappen, design patterns...)?
Ik heb dezelfde structuur als het voorbeeld van in de lessen. Testen staan in  /__test__ map. Configuratie staat in /config en andere zoals tsconfig en jest.config.ts staan in de root folder.
 mijn apidoc word gegenereerd in /doc. In de src map staan alle functionaliteiten van de api,
  core bevat alle belangrijke centrale functionaliteiten. Data bevat de databank data, 
  rest laag zorgt ontvangt de http requests, service communiceert via prisma met de databank voor data op te halen en aan te passen. 

## Extra technologie

### Web Services

> Wat is de extra technologie? Hoe werkt het? Voeg een link naar het npm package toe!
APIdoc https://www.npmjs.com/package/apidoc
De apidoc html word statisch meegegeven elke keer dat de pagina word opgevraagd. Deze word elke keer gegenereerd bij het uitvoeren van yarn start:dev.

## Gekende bugs

### Web Services

Er zijn geen gekende bugs in de api.

## Reflectie

> Wat vond je van dit project? Wat heb je geleerd? Wat zou je anders doen? Wat vond je goed? Wat vond je minder goed?
Het was moeilijk om te volgen, en veel zelf uitzoeken.
Maar uiteindelijk was het super leerrijk, en zou ik dit olod zeker in de opleiding houden. ik denk dat dit zeker een nodige skill is om te hebben (een api structuur een beetje kennen) in het professionele IT leven.
> Wat zou je aanpassen aan de cursus? Wat zou je behouden? Wat zou je toevoegen?
Als ik iets zou toevoegen aan de cursus is het een extra les voor de backend-only studenten dat deze mee zouden doen aan de eerste (paar) les(sen) met front-end. Dit zou een beter idee geven van het doel en hoe de api gebruikt zou kunnen worden. Dit was voor mij als alleen backend student heel vaag en abstract in het begin zelf als was eer een beetje uitleg over gegeven.