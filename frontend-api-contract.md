# Auvynt Backend API Contract

This contract describes the API currently implemented in this repository. It is intended for frontend clients and AI coding agents. If this file and the running OpenAPI document differ, treat the running backend as authoritative and update this contract with the implementation.

## Connection and authentication

- Local base URL: `http://localhost:3000/api/v1` (the port can be changed with `PORT`).
- Send JSON request bodies with `Content-Type: application/json`.
- Protected endpoints require `Authorization: Bearer <accessToken>`.
- Access tokens expire after 15 minutes. Refresh tokens expire after 30 days, rotate on refresh, and must be replaced with the returned token. Reuse of a spent refresh token revokes its token family.
- No cookies are used. Keep refresh tokens in the client’s secure credential store and avoid exposing them in URLs, logs, or analytics.
- The API currently returns JSON directly, without a `{ data: ... }` wrapper.
- UUIDs are strings. Date and time values are ISO 8601 strings in UTC.
- `NODE_ENV=production` disables Swagger UI and its JSON document. In development, Swagger UI is at `/docs` and OpenAPI JSON is at `/docs-json` (these are outside `/api/v1`).

## Common response behavior

Nest validation rejects unknown request properties and invalid DTO values with HTTP `400`. Ordinary Nest errors generally use `{ "statusCode": number, "message": string | string[], "error": string }`. Mapped Prisma errors use `{ "statusCode": number, "message": string }`.

| Status | Meaning |
| --- | --- |
| `200` | Request succeeded |
| `201` | Resource created (Nest default for `POST`) |
| `204` | Succeeded with no response body |
| `400` | Invalid input or database constraint error |
| `401` | Missing/invalid access token or invalid credentials |
| `403` | Signed in but not allowed to act on the resource |
| `404` | Resource is missing or not visible to the caller |
| `409` | Duplicate resource or concurrent state conflict |
| `429` | Rate limit exceeded |

## Endpoint index

### Health and welcome

| Method and path | Auth | Success |
| --- | --- | --- |
| `GET /` | Public | `200`, string: `Welcome to Auvynt API!` |
| `GET /health` | Public | `200`, `{ "status": "ok" }` |
| `GET /health/ready` | Public | `200`, `{ "status": "ready" }`; `503` if database is unavailable |

### Authentication

#### `POST /auth/register` — public, `201`

```json
{
  "email": "alex@example.com",
  "username": "alex_rivera",
  "password": "a-password-at-least-12-chars",
  "fullName": "Alex Rivera"
}
```

Username accepts 3–30 letters, digits, or underscores. Password length is 12–128 characters. Email and username are case-normalized to lowercase. Duplicate email/username returns `409`.

#### `POST /auth/login` — public, `200`

```json
{ "email": "alex@example.com", "password": "a-password-at-least-12-chars" }
```

#### `POST /auth/refresh` — public, `200`

```json
{ "refreshToken": "<refresh token from register, login, or previous refresh>" }
```

#### Register, login, and refresh response

```json
{
  "user": {
    "id": "uuid",
    "email": "alex@example.com",
    "username": "alex_rivera",
    "fullName": "Alex Rivera",
    "avatarUrl": null,
    "bio": null,
    "emailVerified": false,
    "createdAt": "2026-12-22T12:00:00.000Z"
  },
  "accessToken": "<JWT>",
  "refreshToken": "<opaque token>",
  "tokenType": "Bearer",
  "expiresIn": 900
}
```

The refresh response’s `user` currently contains `id`, `email`, `username`, and `fullName`; clients should not depend on optional profile fields being present in that response.

#### `POST /auth/logout` — public, `204`

```json
{ "refreshToken": "<refresh token to revoke>" }
```

This route needs no access token; possession of a refresh token is sufficient to revoke it.

#### `POST /auth/change-password` — bearer auth, `204`

```json
{
  "currentPassword": "current password",
  "newPassword": "a-new-password-at-least-12-chars"
}
```

All active refresh sessions are revoked after a successful password change. Sign in again to get new tokens.

### Users

#### `GET /users/me` — bearer auth, `200`

Returns the current profile: `id`, `email`, `username`, `fullName`, `avatarUrl`, `bio`, `emailVerified`, and `createdAt`.

#### `PATCH /users/me` — bearer auth, `200`

Send one or more of:

```json
{ "fullName": "Alex Rivera", "bio": "Hello there", "avatarUrl": "https://cdn.example.com/avatar.jpg" }
```

Limits: `fullName` 1–120 characters, `bio` 1–500, `avatarUrl` 1–2048. Response contains the updated profile and `updatedAt`.

#### `GET /users/:username` — public, `200`

Returns public fields only: `id`, `username`, `fullName`, `avatarUrl`, `bio`, and `createdAt`. Inactive users are not returned.

### Organizations

All organization routes require bearer auth.

#### `POST /organizations` — `201`

```json
{ "name": "Northstar Studio", "slug": "northstar-studio", "description": "A creative team" }
```

Name is 2–120 characters; slug is 2–140 lowercase letters/digits separated by single hyphens; description is 1–1000 characters. The caller becomes the owner and an `OWNER` member.

#### `GET /organizations/:slug` — `200`

Returns organization fields and member summaries (`userId`, `role`).

#### `PATCH /organizations/:slug` — `200`

Owners and admins may update `name` and/or `description` using the same limits as creation.

#### `GET /organizations/:slug/experiences` — `200`

Lists that organization’s public, published experiences, ordered by start time.

#### `POST /organizations/:slug/members` — `201`

```json
{ "userId": "uuid" }
```

Owners/admins can add a user. New members receive role `MEMBER`; an existing membership is reset to `MEMBER` by this endpoint.

#### `PATCH /organizations/:slug/members/:memberId` — `200`

```json
{ "role": "ADMIN" }
```

Allowed values: `ADMIN`, `MEMBER`. Owner membership cannot be changed through this endpoint.

#### `DELETE /organizations/:slug/members/:memberId` — `204`

Owners/admins can remove non-owner members.

### Experiences and participation

Experience types: `EVENT`, `MEETING`, `DEBATE`. Visibility: `PUBLIC`, `PRIVATE`, `UNLISTED`. Status: `DRAFT`, `PUBLISHED`, `CANCELLED`, `ARCHIVED`.

#### `GET /experiences` — public, `200`

Query parameters:

| Name | Optional | Details |
| --- | --- | --- |
| `limit` | Yes | Integer 1–100; defaults to 20 |
| `search` | Yes | Case-insensitive title/description search |
| `type` | Yes | `EVENT`, `MEETING`, or `DEBATE` |
| `cursor` | Yes | UUID returned as the previous page’s `nextCursor` |

Response:

```json
{ "items": [{ "id": "uuid", "title": "..." }], "nextCursor": "uuid-or-null" }
```

Only public, published experiences are listed.

#### `GET /experiences/:slug` — public, `200`

Returns a public, published experience. Draft, private, unlisted, cancelled, or unknown experiences return `404` on this route.

#### `GET /experiences/id/:id` — bearer auth, `200`

Returns an experience owned by the current user, including drafts.

#### `POST /experiences` — bearer auth, `201`

```json
{
  "title": "Design meetup",
  "slug": "design-meetup",
  "description": "A community meetup",
  "type": "EVENT",
  "visibility": "PUBLIC",
  "startsAt": "2027-02-10T18:00:00.000Z",
  "endsAt": "2027-02-10T20:00:00.000Z",
  "location": "Lagos",
  "capacity": 50,
  "organizationId": "optional-organization-uuid"
}
```

`visibility`, `location`, `capacity`, and `organizationId` are optional. End time must be after start time. The caller becomes the `HOST`. Organization-linked experiences can be created only by an organization owner/admin. New experiences start as `DRAFT`.

#### `PATCH /experiences/:id` — bearer auth, `200`

The creator may update one or more of: `title`, `description`, `startsAt`, `endsAt`, `visibility`, `location`, `capacity`. Uses the corresponding create limits. End time must remain after start time.

#### `POST /experiences/:id/publish` — bearer auth, `200`

Publishes a draft owned by the caller.

#### `POST /experiences/:id/cancel` — bearer auth, `200`

Cancels a draft or published experience owned by the caller.

#### `POST /experiences/:id/join` — bearer auth, `200`

Joins a published, non-private experience. Private experiences require an accepted invitation. Capacity is checked; an existing cancelled membership is reactivated if space remains. Returns the membership object.

#### `POST /experiences/:id/leave` — bearer auth, `200`

Cancels the current user’s confirmed `PARTICIPANT` membership. Hosts/co-hosts cannot leave through this route.

#### `POST /experiences/:id/invitations` — bearer auth, `201`

```json
{ "userId": "uuid" }
```

Confirmed hosts/co-hosts may invite active users. A duplicate pending invitation returns `409`.

#### `GET /experiences/invitations` — bearer auth, `200`

Lists the current user’s pending invitations, including experience details and sender summary.

#### `POST /experiences/invitations/:invitationId/accept` — bearer auth, `200`

Accepts a pending invitation and returns a confirmed membership. Expired invitations return `400`; full experiences cannot be joined.

#### `POST /experiences/invitations/:invitationId/cancel` — bearer auth, `200`

The sender cancels a pending invitation. Returns `{ "status": "CANCELLED" }`.

### Cinema rooms

All cinema routes require bearer auth. Room creation and playback/end controls require the experience host.

| Method and path | Body | Success |
| --- | --- | --- |
| `POST /cinema/rooms` | `{ "name": "Main room", "experienceId": "uuid" }` | `201`, room |
| `POST /cinema/rooms/:id/join` | None | `201`, participant |
| `POST /cinema/rooms/:id/leave` | None | `201`, `{ "count": number }` |
| `GET /cinema/rooms/:id` | None | `200`, room and participants |
| `POST /cinema/rooms/:id/playback` | `{ "position": 12.5, "isPlaying": true }` | `201`, room |
| `POST /cinema/rooms/:id/end` | None | `201`, ended room |

Only confirmed experience members can join/read a room. `position` is a non-negative number. Room responses include `id`, `experienceId`, `name`, `hostId`, `status` (`WAITING`, `LIVE`, `ENDED`), `playbackPosition`, `isPlaying`, `playbackUpdatedAt`, and `createdAt`.

### Chat

All chat routes require bearer auth and confirmed experience membership.

| Method and path | Body/query | Success |
| --- | --- | --- |
| `POST /chat/experiences/:experienceId/messages` | `{ "content": "Hello" }` | `201`, message |
| `GET /chat/experiences/:experienceId/messages` | `limit` (1–100, default 30), optional `cursor` | `200`, page |
| `PATCH /chat/messages/:messageId` | `{ "content": "Edited" }` | `200`, message |
| `DELETE /chat/messages/:messageId` | None | `200`, empty body |

Message content is 1–4000 characters. Edit/delete is allowed for the author’s text messages only. History is newest-first and returns `{ "items": [...], "nextCursor": "uuid-or-null" }`.

### Gifts

All gift routes currently require bearer auth.

| Method and path | Body | Success |
| --- | --- | --- |
| `GET /gifts` | None | `200`, active gift catalogue |
| `GET /gifts/:giftId` | None | `200`, gift |
| `POST /gifts/transfers` | See below | `201`, transfer |
| `GET /gifts/transfers/sent` | None | `200`, transfers with recipient summary |
| `GET /gifts/transfers/received` | None | `200`, transfers with sender summary |

Transfer body:

```json
{
  "recipientId": "uuid",
  "giftId": "uuid",
  "experienceId": "optional-uuid",
  "message": "optional message"
}
```

`message` is optional, 1–500 characters. Sender and recipient must be different active users. When an experience is supplied, both must be confirmed members. Transfers are virtual and set to `SENT`; this API does not charge money. Run `pnpm prisma:seed` to add the starter catalogue to a newly migrated database.

### Notifications

All notification routes require bearer auth.

| Method and path | Success | Notes |
| --- | --- | --- |
| `GET /notifications` | `200`, notification array | Current user’s newest 100 |
| `PATCH /notifications/:id/read` | `200`, `{ "count": number }` | Only the current user’s notification is affected |
| `PATCH /notifications/read-all` | `200`, `{ "count": number }` | Marks all unread notifications read |

Notification fields: `id`, `recipientId`, `type`, `title`, `body`, optional `referenceType`/`referenceId`, nullable `readAt`, and `createdAt`.

### Media metadata

All media routes require bearer auth. The API records metadata; it does not upload file bytes.

#### `POST /media` — `201`

```json
{
  "url": "https://cdn.example.com/file.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 128000,
  "experienceId": "optional-uuid"
}
```

`url` must be HTTPS; `sizeBytes` must be a positive integer. The response returns `sizeBytes` as a decimal string because PostgreSQL `BIGINT` is not JSON-safe as a JavaScript number.

#### `GET /media` — `200`

Lists the current user’s assets, newest first.

#### `GET /media/:id` — `200`

Returns an asset owned by the current user.

## Enums and common record fields

- Organization roles: `OWNER`, `ADMIN`, `MEMBER`.
- Experience roles: `HOST`, `CO_HOST`, `PARTICIPANT`.
- Membership status: `PENDING`, `CONFIRMED`, `CANCELLED`.
- Invitation status: `PENDING`, `ACCEPTED`, `DECLINED`, `CANCELLED`.
- Gift transfer status: `PENDING`, `SENT`, `CANCELLED`.
- Most created records include UUID `id` and ISO `createdAt`; mutable records may also include `updatedAt`.

## Not currently provided

There are no email-verification/password-reset endpoints, external identity login endpoints, file upload endpoint, WebSocket transport, payment processing, or notification delivery provider. The frontend should not assume these flows exist. The media endpoint only records an already available HTTPS URL.
