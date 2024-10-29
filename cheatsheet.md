Yarn: Yarn is het programma dat alle dependencies zal installeren

Koa, NodeJS: Voor het bouwen van web API's wordt er meestal een framework gebruikt en geen 'naakte' Node.js. Maar er word koa in deze cursus gebruikt

De package.json bevat alle metadata van ons project, meer in het bijzonder alle dependencies en commando's om onze app te starten.

Wanneer je een package installeert, zal yarn een yarn.lock bestand aanmaken. Dit bestand bevat de exacte versies van de packages die geïnstalleerd zijn. Dit bestand moet je zeker mee opnemen in je git repository. Dit zorgt ervoor dat iedereen exact dezelfde versies van de packages gebruikt.s