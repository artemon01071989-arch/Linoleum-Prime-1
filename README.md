# Linoleum Prime Android

Mobile-first shop packaged with Capacitor. Features: catalog, manufacturer filters, room area/price calculator (comma or dot decimals), Viber order handoff, phone calls, local admin product management and photo selection from the device gallery.

## Build APK

GitHub Actions workflow `Build Linoleum Prime APK` builds a debug APK on push or manual dispatch. Download `Linoleum-Prime-APK` from the completed workflow run's Artifacts section.

Initial admin PIN: `2468`. Change `ADMIN_PIN` in `www/app.js` before distributing publicly. Products and photos are stored locally on the device; they are not synchronized to other devices.
