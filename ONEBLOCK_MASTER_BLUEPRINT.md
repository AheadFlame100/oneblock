# ONEBLOCK — Master Development Blueprint

## 1. Project identity

- Product: ONEBLOCK
- Tagline: “One Identity. One Community. One Standard.”
- Institution: Bataan Peninsula State University (BPSU), Main Campus
- Program/section: Bachelor of Science in Civil Engineering (BSCE) 1A
- Initial public domain: Vercel-provided free domain
- Primary language: English
- Secondary language: Filipino
- Visual direction: architectural, modern, editorial, professional, prestigious, community-centered
- Avoid generic AI-template styling, repetitive card grids, excessive gradients, oversized pill navigation, and unnecessary animation.

### Brand palette
- Midnight Navy: `#101D35`
- Academic Gold: `#D7B978`
- Ivory: `#F5F3EE`
- Slate: `#526174`

Use the approved circular ONEBLOCK logo asset supplied by the project owner. Do not recreate or replace it without approval.

## 2. Development workflow

- Development environment: Antigravity
- Source control: GitHub
- Hosting: Vercel
- Database and file storage: Supabase
- Recommended frontend: Next.js with TypeScript
- Styling: Tailwind CSS or a consistent CSS system; choose once and avoid mixing approaches.
- Use stable, maintained dependencies only. Do not add a package for a feature that can be implemented safely with existing tools.

Do not start implementation until the developer has inspected the repository and documented its current state. If an existing project is present, preserve working code and adapt it instead of replacing it.

## 3. Public navigation and pages

Proposed navigation, subject to a clean responsive layout:
- Home
- About
- People
- Academics
- Online Library
- Achievements
- Events & Activities
- Notice Wall
- Gallery
- Contact

Keep navigation organized. Group related destinations rather than making every subsection a top-level item. Include global search, EN/FIL switcher, Light/Dark Mode control, and discreet Admin Portal shortcut.

### Home
- ONEBLOCK identity and tagline
- latest announcements
- selected achievements
- officer highlights
- academic/library highlights
- selected events and activities
- selected gallery content
- links to important sections

### About
- block story and history
- mission, vision, and values
- identity and institutional context

### People
- public individual profiles for official class officers only
- portrait, full name, official position, short biography, responsibilities, and term if supplied
- no individual public profiles for regular classmates
- classmates may appear in approved group photos or public features
- obtain consent before publishing identifiable student images or personal information

### Academics
- subject directory
- academic resources and study materials
- approved project showcases if enabled
- no private grades, student records, or restricted materials

### Online Library
- both BSCE-focused and general academic materials
- feature Civil Engineering first
- categories: Civil Engineering; Engineering Mathematics; Physics; Chemistry; Architecture & Design; Computer & Technology; General Education; Literature & References
- search and filters: title, author, subject, availability, format
- curated collections such as Essential Books for BSCE Students, Engineering Mathematics Picks, and Editor’s Picks
- book details: cover, title, author, description, category, availability, permitted preview, and source link
- embedded preview only where the source/license permits it
- full-book button links to a lawful source
- never upload or distribute copyrighted full books without permission
- clearly distinguish “free full access” from “preview only”

### Achievements
- awards, competition results, certifications, and approved recognitions
- include dates and supporting context only when verified

### Events & Activities
- announcements, activity descriptions, photos, and documentation
- no events calendar in initial release

### Notice Wall
- dedicated interactive corkboard-inspired bulletin board, based on the first visual reference selected by the owner
- colorful sticky notes, paper textures, pins/tape, restrained rotation and shadows
- click/tap a note to animate and expand its full content
- note fields: title, body, category, publication date, optional expiry date, color/theme, pinned/featured state, language version, publication status
- categories may include reminders, events, deadlines, and important announcements
- accessible keyboard/touch interaction; reduced-motion mode must disable or simplify animation
- admin can create, edit, publish immediately, unpublish, pin, and delete notes

### Gallery
- approved class and event photographs
- optimized images, lazy loading, meaningful alt text
- no private or sensitive student information

### Contact and Feedback
- social media links only; no embedded social feeds
- public feedback form with optional name and email, anonymous submission allowed
- feedback categories: suggestion, correction/report, general feedback, feature request
- submissions are private and never automatically published
- admin can view, mark New/Reviewed/Resolved, and delete spam
- admin reply by email is optional and only works after a legitimate email provider is configured; do not pretend email was sent if it was not
- validate and rate-limit submissions; do not allow arbitrary public file uploads in the initial release

## 4. Global experience

- Fully responsive on phones, tablets, and desktops
- English default; Filipino option for all major interface content
- visitor language preference persists
- Light Mode default; Dark Mode option; preference persists
- enhanced accessibility: adjustable font size, sufficient contrast, keyboard navigation, visible focus, reduced motion, labels, alt text, semantic headings
- global search across public announcements, officers, achievements, events/activities, resources, and library books
- search results grouped by content type and open the relevant detail/page
- optimize image sizes and formats; lazy-load below-the-fold content
- branded loading animation using approved circular logo; do not delay content unnecessarily
- complete footer: logo/tagline, quick links, BPSU identity, approved contact details, social links, copyright, back-to-top

## 5. Admin Portal

### Access
- discreet side/lower-right admin shortcut, not a primary navigation item
- separate admin password screen
- one shared custom password; no usernames or individual admin accounts in initial release
- the password previously shared in chat must be considered exposed and must NOT be used for production
- generate a new strong secret outside source code and store it only in secure deployment environment variables or a secure secret store
- never place plaintext password, password hash, Supabase service-role key, or other secrets in browser code, GitHub, logs, screenshots, or public documentation

### Dashboard sections
- Overview
- Announcements / Notice Wall
- Officers
- Achievements
- Events & Gallery
- Academics
- Online Library
- Feedback
- Website Settings
- Activity History
- Backup & Recovery
- Security / Sessions

### Publishing
- admins can save/edit content and publish immediately
- preview is available before publishing
- all content mutations require authenticated admin session and server-side authorization
- confirm destructive actions and support safe recovery where possible

### Session expectations
- separate independent session per device
- multiple devices may be active simultaneously
- explicit logout revokes that device's session
- closing a tab/window should trigger best-effort logout, but browser shutdown events are not reliable; security must not depend on tab-close detection
- use short-lived sessions with server-side expiry and inactivity timeout
- do not use persistent localStorage tokens
- provide a session list and ability to revoke sessions if practical
- password change requires current password, new password, and confirmation
- on password change, revoke other active sessions; document whether current session is retained or reauthenticated
- no email password recovery; forgotten password is reset manually through secure server-side configuration
- lockout after 5 consecutive failed attempts for 15 minutes, enforced server-side and protected against trivial bypass
- do not rely solely on client-side counters or IP-only controls

### Activity log
- record event type, timestamp, target/content identifier, and outcome
- do not log passwords, session tokens, secrets, or full sensitive feedback content
- because the password is shared, logs cannot reliably identify which human admin performed an action; label actor as shared admin session/device where appropriate

## 6. Recommended architecture

Use a maintainable Next.js + TypeScript application with server-side routes/actions for privileged operations.

Supabase:
- PostgreSQL for structured content
- Storage for approved images and permitted preview files
- Row Level Security (RLS) enabled on every exposed table
- public visitors receive read-only access to published, non-sensitive content only
- public clients must never receive service-role credentials
- admin writes must pass through trusted server-side code after session validation
- storage buckets must be private by default; use public access only for assets intentionally approved for public display
- validate file type, size, and content; use generated storage names; prevent executable uploads
- separate public published data from private feedback and admin/security tables

Suggested content entities (final schema to be reviewed before migration):
- announcements / notice_posts
- officers
- achievements
- events
- gallery_items
- subjects
- resources
- library_books
- library_collections and collection_books
- feedback
- feedback_replies
- site_settings
- admin_sessions
- admin_login_attempts
- admin_activity_logs
- backup metadata

Do not create committee-management tables or events-calendar functionality in the initial release.

## 7. Backups and recovery

- implement scheduled database backups only after verifying the actual Supabase plan capabilities
- Supabase plan features and retention vary; never claim automated backups or point-in-time recovery are active until configured and tested
- include a manual export/backup path for database content
- uploaded files need a separate backup/synchronization strategy; database backups alone do not protect Storage objects
- store backups separately from the production project, with access restricted and encryption where feasible
- test restoration in a non-production environment before relying on it
- show last successful backup and errors in admin UI only when backed by real job status
- never display fake backup success

## 8. Quality and security acceptance criteria

Before launch:
- no TypeScript/build/lint errors
- no broken navigation or dead buttons
- no placeholder links presented as working features
- no secrets in repository or client bundle
- RLS and server-side authorization tested
- public visitors cannot create/edit/delete content
- anonymous feedback cannot read other feedback or admin replies
- admin endpoints reject unauthenticated requests
- session expiration and logout verified
- lockout verified with server-side tests
- password change and session revocation verified
- file uploads enforce type/size limits and access rules
- XSS protections: render user content safely; sanitize any allowed rich text
- CSRF protection for cookie-authenticated mutations
- secure cookies: HttpOnly, Secure in production, appropriate SameSite setting
- security headers and a restrictive Content Security Policy where compatible
- dependency audit and removal of unused packages
- mobile, keyboard, reduced-motion, and contrast checks
- backups and restoration tested
- legal permission checked for all books and media

## 9. Initial release exclusions

Do not build these unless the owner explicitly approves a later phase:
- committee management
- events calendar
- public student content-submission portal
- full public student directory
- individual student profiles beyond official officers
- social media feed embeds
- email password recovery
- custom paid domain
- advanced analytics beyond reliable basic counts

## 10. Definition of done

A feature is complete only when:
1. implementation is finished,
2. relevant automated/manual tests pass,
3. mobile and desktop behavior is checked,
4. accessibility and security implications are reviewed,
5. no known critical/high-severity issue remains,
6. progress and any remaining limitations are recorded in `ONEBLOCK_PROGRESS.md`.

Never claim “hacker-proof.” The target is defense-in-depth, least privilege, tested controls, and a documented response plan.
