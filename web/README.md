# Ascend website

The landing page includes an interactive habit checklist and embeds a web build of the Expo app.

## Run locally

Use Node.js 24. From the project root, install the app dependencies and export the demo.

```sh
npm ci --prefix apps/ascend
npm run build --prefix web
npm start --prefix web
```

Open the [landing page](http://localhost:4173/) or the [full habit tracker](http://localhost:4173/app/). After building, macOS users can double-click **Start.command** to launch Ascend.

Use the HTTP links above so web storage, modules and Ascend's browser encryption work correctly. If the port is in use, set `ASCEND_PORT` to a free port before starting the server. Changing ports or switching between localhost and 127.0.0.1 gives you a separate browser profile.

## Explore the motion

- Scroll down slowly to bring the habit rows forward from the phone. Add two glasses and check off the reading goal to finish the sample day.
- On a desktop, move the pointer across the scene to change the viewing angle. The site follows the system's reduced-motion setting and responds to changes while the page is open.

The perspective effects run in the browser with CSS and JavaScript. [Motion code](shared/motion.js) handles scene visibility and phone depth.

## Try the demo

Select an App Store or Google Play badge to see the install preview, then choose **Open Ascend demo**. The close button returns you to the landing page. The arrow in the demo header opens the app in a new tab.

In the app, choose **Get started**, enter a sample name and a six-digit test PIN, then select habits. Use the same PIN when you reopen the demo. Your journal stays in this browser. The sample on the landing page resets independently. Biometric unlock, scheduled reminders and haptics require the mobile app.

Clearing site data removes the local demo data. Use sample details in the browser demo.

## Connect store listings

Open [shared/stores.js](shared/stores.js). Replace `ios: null` with the quoted App Store URL and `android: null` with the quoted Google Play URL. A configured badge opens the listing. Any platform left at `null` keeps its local preview. Reload the page to see changes.

## Project layout

- [The landing page](ascend) contains the HTML, CSS, JavaScript, fonts and media.
- [Base styles](shared/base.css) and [launch controls](shared/launch.js) handle dialogs, navigation and the demo frame. [The local server](server.mjs) serves the site, supports video ranges and handles app navigation.
- [The build script](../scripts/build-sites.mjs) sets `EMBEDDED_DEMO=1` for the Expo export and mounts the browser preview at `/app/`. Rebuild after changing the Expo app.
- Deploy `build/ascend/` at the root of a static host. The generated `_redirects` file handles direct app links on Cloudflare Pages.

## Design review notes

- The mobile review caught joined words in two section titles and a hard edge around the animation. The headings now wrap with natural spaces. The typing scene sits in an arch, with a pause control and a still frame for reduced motion.
- Each badge announces a preview until its listing URL is present. Matching SVG arrows and disclosure marks keep the controls consistent. Escape returns to the landing page even when the embedded demo has focus.
