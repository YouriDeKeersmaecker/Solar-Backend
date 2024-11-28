---
name: Ik heb een probleem
about: foreign/primary key en response coede probleem testen
title: ''
labels: ''
assignees: thomasaelbrecht

---

> Zorg ervoor dat enkel jouw docent bij de assignees staat

**Beschrijving**
Wanneer ik mijn testen probeer uit te voeren krijg ik een foreign key probleem.Ik dacht dat dit aan mijn autoincrement van mijn id's lag. In de databanktabel van systems zijn er na de testen 2 elementen met id 3 en 4 wat niet zou mogen

U zei dat er een onderliggend probleem was. Dit door de response code dat 201 in de plaats van 201 teruggaf.

**Probleem reproduceren**
Stappen om het probleem te reproduceren:
1. yarn test

**Verwacht gedrag**
eerste test geeft foute response code 201 ipv 200. En de daaropvolgende testen geven primary/foreign key constraints

**Screenshots**
Indien nodig, voeg screenshots, een GIF of een video toe om het probleem te demonstreren.

**Extra context**
Indien nodig, voeg hier extra context toe die nodig is om de applicatie/het probleem te begrijpen.
