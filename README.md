# Ascend

Ascend is a private habit tracker and journal built with React Native, TypeScript and Expo.

[![Ascend mascot beside the daily habit checklist](docs/ascend.jpg)](http://localhost:4173/)

After starting the website, [visit the landing page](http://localhost:4173/) or [try the browser demo](http://localhost:4173/app/). Use a sample name and a six-digit test PIN. Choose a habit, check it off and open Insights. The demo saves your journal in this browser.

## Run the mobile app

Use Node.js 24 and run these commands from the project root.

```sh
cd apps/ascend
npm ci
npm start
```

Press **i** for an iOS simulator or **a** for an Android emulator with the corresponding tools installed. Run `npm test`, `npm run typecheck` and `npm run lint` from the same folder.

## Run the website

From the project root, install the app dependencies, export the embedded Expo demo and start the site.

```sh
npm ci --prefix apps/ascend
npm run build --prefix web
npm start --prefix web
```

Open [Ascend](http://localhost:4173/). The static site builds to `build/ascend/`. See the [website guide](web/README.md) for deployment and store link configuration.

## Project files

- [Mobile app and documentation](apps/ascend)
- [Website source](web/ascend)
