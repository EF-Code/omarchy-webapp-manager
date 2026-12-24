# Changelog

## 0.1.5

- Ensure newly created launchers and downloaded icons are private to the installing user.

## 0.1.4

- Publish native installer output without overwriting existing launchers or icons.
- Accept the native installer’s quoted single URL argument and preserve percent encoding.

## 0.1.3

- Qualify Omarchy singleton references for Qt 6.12 and support bar orientation explicitly.
- Use the new marketplace ID `io.github.ef-code.omarchy-webapp-manager`; retain existing user launchers and document manual widget migration.
- Render desktop-entry labels and helper messages as plain text and cancel stale removal confirmations when the model refreshes.
- Add portable model and helper regressions.
