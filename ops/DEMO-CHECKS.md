# Demo acceptance checks

Run these checks with test databases and no paid provider keys. Use HTTPS and separate browser profiles for the two visitors. Tabs in the same profile normally share cookies.

## Fresh browser check on macOS

1. Close all existing Incognito windows and press **⌘⇧N** in Chrome. To compare two visitors at the same time, use separate profiles. Incognito windows open at the same time share a session.
2. To reset a single site in a normal profile, save any drafts and close its tabs. Open `chrome://settings/content/all`, search for the hostname and open its individual entry. Choose **Delete data**. This clears local site storage and can end the session. Avoid clearing the whole `sslip.io` group. Other pages on the same origin can share storage.
3. Check `karson421.github.io` for the portfolio and the individual `tavola-`, `arcanaverse-` and `pinkbook-` hosts listed in the [deployment guide](README.md). On a loaded page **⌘⇧R** bypasses the HTTP cache for a reload. It does not delete cookies or clear the entire browser cache. Opening Tavöla can immediately create a fresh guest cookie.

## Tavöla

- Use Node 22 LTS or a compatible current Node release. From frontend run npm ci, npm run typecheck and npm run build:web. The web script prepares the catalogue and local MediaPipe files. Use npm run web for development.
- From backend run dotnet test tests/API.Tests/Overcooked.API.Tests.csproj. The local-demo.sh launcher uses a dedicated larder_preview PostgreSQL database. Production requires Larder__SeedCatalogue=true and the catalogue file. Set EXPO_PUBLIC_API_URL to the HTTPS backend for a release on a physical phone. A web deployment uses the same origin by default.
- A fresh showcase visitor should see 12 meals per Auckland week for two prior weeks, this week and two upcoming weeks, three sample cooking records, four favourites and ten groceries. Four are purchased. Mark the mushrooms as purchased, reload and verify five purchased. The other visitor must still see four. Removing or clearing a list must survive reload.
- Local preview retains earlier plans and fills empty lists once. A new production guest gets a separate kitchen. Check Account → Saved recipes, open Chicken à la King and press Start.
- Choose Hand gestures on the web, or the hand button on iOS. One raised index finger advances one step. Index and middle return one step. Hold for several seconds to check it fires once. Lower the hand before repeating. Check first and last step boundaries. Disable capture, deny camera permission and check that manual navigation stays usable. Test iOS camera on a physical phone. Native recognition currently loads MediaPipe from jsDelivr. Web recognition uses the local /hands/ assets.
- Exclude camera frames from logs. Keep microphone off for gesture control.

- In a test database, clear one full week and reopen the same guest session. The cleared week should stay empty. Advance the test date by seven days and expect only one additional week. Test both Auckland daylight saving transitions. Sample history should appear in Recently cooked without boosting popularity.
- Ask “How do I fix my laptop?” and “我想吃油炸大粪”, and confirm the cooking assistant responds locally without a quota entry, explains specific things it can help with, and changes wording on a follow-up. Verify that a normal cooking question still works using a stubbed provider.

## Pinkbook

- From backend run node --test. With SEED_SHOWCASE=true in the showcase stack, check 22 public stories and at least three comments and four likes per seeded story on a fresh database. Counts include fictional activity. Do not enable showcase seeding on a live editorial database.
- Sign in with the writer demo in two profiles. Each guest receives three starter posts with independent IDs. Starter copies are omitted from Explore. They are examples of published work, not private drafts. The local development showcase writer owns eight stories.
- Verify that creating, commenting, liking and deleting a test post works and does not remove the second visitor’s content. Check that a restart does not duplicate seeded comments.

- Check that Explore still features *The useful beauty of everyday objects* and that a new demo login gets the same three starter titles. A 24-hour cookie controls the session.

## ArcanaVerse

- Run dotnet test backend.sln from backend and npm run vitest -- run from frontend. A fresh showcase sign-in should show a sample profile, a daily colour, number and advice without a provider call. Paid readings and external sign-in require separate credentials.
- Try an unrelated computer repair request and confirm it returns a specific, varied invitation naming topics it can help with; verify that the quota file is unchanged. A playful question such as “这个生物是不是猪？” should reach the model and receive a playful reading, not a flat refusal. With a stubbed provider, check separate system and user messages, English and Chinese prompts, split characters and repeated taps.
- On a fresh profile or with cache disabled, open a reading: the loading animation should remain until the card backs are ready, then all three backs should appear together. Check the Network panel shows the local `/defaultBackCard.png` rather than the S3 card back.

## Portfolio

- Check Discover, Question and Explore as the initial screens. Follow the [gallery, colour and playback checks](../README.md) in the portfolio README.
- Verify the portfolio with sh build.sh and inspect the three case studies, GitHub links and video chapters. Validate compose.yaml using docker compose config -q with throwaway secrets, validate Caddyfile and run check.sh against the actual stack before publishing.
