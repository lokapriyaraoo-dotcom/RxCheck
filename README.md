# RxCheck — Prescription review assistant

RxCheck is an Android prototype that helps organise text from a prescription for HUMAN VERIFICATION. It is not a medical device or a validated clinical decision-support system.

> CLINICAL SAFETY: RxCheck does not diagnose, prescribe, calculate safe doses, confirm that a medicine combination is safe, recommend substitutions, or tell a user to start/stop/change treatment. OCR can misread medicine names, decimal points, units and handwriting. A missing warning is not evidence of safety. Always verify the original prescription and consult a qualified pharmacist or prescriber.

## What the current app does

- Capture a prescription photo or select up to five images. Images are processed locally for OCR and are not sent to an RxCheck server.
- Read printed text on-device with Google ML Kit Text Recognition v2 (expo-mlkit-ocr). An experimental PaddleOCR PP-OCRv5 mobile native Android path is also included for a separate handwriting attempt; it runs locally with ONNX Runtime and OpenCV.
- Apply conservative, local pattern matching to suggest some patient fields and medicine candidates. Extraction is incomplete and unverified; the app does not guarantee that every medicine or dose is detected.
- Let the user correct or enter patient and medicine details manually.
- Query the public openFDA Drug Label API for individual label excerpts by medicine name. This is NOT a pairwise interaction checker.
- Provide external medicine-name search links for prescribed medicines only.
- Save review history locally in an SQLCipher-encrypted SQLite database. Its 256-bit random database key is stored using Android Keystore through Expo SecureStore. History is not synchronised to an RxCheck cloud account. Users can delete individual reviews or clear all history in the app.
- Disable Android app backup and cleartext HTTP traffic in the Android app configuration.

## Privacy and network data

The scanner uses on-device Google ML Kit for printed text and an experimental native PaddleOCR/ONNX Runtime path for handwriting attempts. The OCR flow does not upload prescription images or OCR text to an RxCheck backend. The current app has no account login, no cloud AI autofill and no RxCheck API session tokens.

The medicine-label screen sends medicine names entered by the user to the public openFDA API when the user requests a label lookup. It does not send the prescription image or patient demographics to openFDA. Network requests to that public service must use HTTPS. No validated drug-interaction database is connected.

If an older Cloudflare Worker was deployed for RxCheck, the current app no longer uses it. Removing legacy worker files from this repository does not delete a Worker already deployed in Cloudflare; delete that old Worker and remove its secrets separately in Cloudflare/Google Cloud.

## Local data protection

- SQLCipher is enabled through the expo-sqlite config plugin for the local history database.
- A 32-byte random database key is generated using the platform crypto API and stored in SecureStore with device-only, unlocked-device accessibility.
- The app fails closed if the stored key is malformed; it does not replace the key and accidentally strand an existing database.
- History records are validated and size-limited before saving. SQL values are parameterized.
- Clear-all history deletes rows, checkpoints/truncates the SQLite write-ahead log and vacuums the encrypted database.
- Android cloud backup is disabled to reduce the chance of encrypted database/key backup mismatch or unintended health-data backup.
- Android cleartext network traffic is disabled.

These controls reduce risk but do not make a compromised, rooted or unlocked device safe. RxCheck does not currently enforce a biometric app lock, remote logout, user accounts, server-side authorization, certificate pinning or root/jailbreak detection. Do not interpret the presence of local encryption as authentication.

## OCR limitations

ML Kit recognises printed text; the local parser only recognises common labelled demographics and simple row/column medicine layouts. The scanner includes a separate experimental PaddleOCR PP-OCRv5 mobile action for handwritten pages. The recognition model is not clinically validated for prescriptions and can miss or misread handwritten text, especially medicine names, strengths and doses. Every OCR field is an UNVERIFIED CANDIDATE. Compare every field with the original prescription; if anything is unclear, do not guess.

## Interaction and label lookup limitations

The app queries individual openFDA product labels for medicine names. The lookup may return no match or be unavailable/rate-limited. A matching label excerpt is not a pairwise interaction result and does not establish safety. The Final Report link to the Drugs.com interaction checker is for manual review; RxCheck does not query, scrape, license, or import its results. No automated integration is configured for Drugs.com, Medscape, FDALabel or Cyntegrity.

## Build requirements

- Node.js 22 or newer.
- Android phone or tablet for camera and on-device OCR end-to-end testing.
- The ML Kit native module does not run in Expo Go. Use the standalone APK built by GitHub Actions or build a custom native APK.

Install and run checks:

    npm install
    npm run typecheck
    npm test
    npx expo-doctor

## Security checks

Pull requests and pushes run the repository CI. A separate security workflow performs secret scanning with Gitleaks and dependency vulnerability auditing with npm audit. See [SECURITY.md](SECURITY.md) for the security model and disclosure process.

## Production readiness

RxCheck is a prototype and has not undergone an independent penetration test, clinical validation, or regulatory assessment. Before production use, complete a threat model, OWASP MASVS assessment, Android APK review, dependency review, privacy notice and retention review, clinical governance, and applicable Indian privacy/regulatory review.
