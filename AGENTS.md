# TerraCorrientes — Agent Instructions

## Project overview

TerraCorrientes is a territorial intelligence platform focused on Corrientes, Argentina. It allows users to explore territorial information, register land parcels and obtain preliminary assessments based on available geographic and user-provided data.

## Technology stack

- Frontend: Next.js 16, React, TypeScript and Tailwind CSS.
- Server state: TanStack Query.
- Client state: Zustand.
- Backend: ASP.NET Core Web API.
- Architecture: N-Tier (Presentation, Business and Data Access layers).
- Database: PostgreSQL / Supabase.
- ORM: Entity Framework Core.
- Authentication: ASP.NET Identity, JWT and refresh token rotation.
- Integration: Next.js Backend for Frontend.
- Geospatial analysis: NetTopologySuite.

## General rules

- Inspect existing implementations before introducing new ones.
- Prefer reusable components and established project conventions.
- Keep changes focused on the requested task.
- Avoid unnecessary dependencies and architectural changes.
- Use English for code identifiers and Spanish for user-facing content.
- Do not introduce mock data into production functionality.
- Do not commit, push, merge or deploy without explicit authorization.
- Never expose credentials, secrets or authentication tokens.

## Architecture boundaries

- Business logic belongs to the .NET API.
- Next.js acts as the presentation layer and BFF.
- Server Components should obtain initial data directly from server-only services.
- Route Handlers support client-side API requests.
- Server Actions handle login and registration.
- Authorization and resource ownership must be enforced by the backend.
- Do not rotate refresh tokens during Server Component rendering.

## Product rules

- Clearly distinguish user-provided, official and estimated information.
- Never invent territorial or agricultural data.
- Do not present preliminary assessments as definitive professional diagnoses.
- Display missing information explicitly.
- Preserve the provenance of territorial datasets.

## Skill selection

- Use $frontend-development for frontend implementation.
- Use $backend-development for API changes.
- Use $auth-session for authentication and token lifecycle changes.
- Use $design-system for UI changes.
- Use $api-integration for frontend/backend contract changes.
- Use $territorial-analysis for geographic and assessment features.
- Use $project-audit for project readiness and rubric compliance.

## Definition of done

- Acceptance criteria are satisfied.
- Loading, empty, success and error states are considered.
- Relevant security and accessibility requirements are satisfied.
- API contracts remain consistent.
- Relevant builds, lint checks and tests are executed.
- Documentation is updated when necessary.
- Unverified behavior and known limitations are reported explicitly.
