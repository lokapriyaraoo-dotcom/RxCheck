# RxCheck Security Policy

## Scope

RxCheck handles prescription images and health-related review data. Treat all prescription content, OCR output, patient details and saved reports as sensitive.

## Current security design

- Prescription OCR is designed to run on-device; the app does not have an RxCheck cloud account or authentication service.
- Saved review history is encrypted with SQLCipher. The database key is generated randomly and stored in platform-backed SecureStore.
- Android backup is disabled and cleartext HTTP traffic is disabled.
- History input is validated and bounded before persistence. Database writes use parameterized SQL.
- Security CI scans for accidentally committed secrets and audits production dependencies.

## Known limitations

The app has not been independently penetration-tested or assessed as compliant with OWASP MASVS. It currently has no biometric app lock, account authentication, server-side authorization, remote logout, certificate pinning, root detection or anti-tampering control. These are not represented as implemented features. A rooted or compromised device can undermine local protections.

## Reporting a vulnerability

Please do not publish exploitable vulnerabilities or real prescription/patient information in public issues. Use GitHub's private vulnerability reporting / Security Advisories for this repository. Include the affected version, impact, reproduction steps and a suggested mitigation where possible. Do not include real patient data, credentials or API keys.

## Response

The maintainers should acknowledge a report, reproduce it in a test environment, assess impact, prepare a fix and publish a security advisory after a coordinated disclosure window.
