# SalesPipe CRM

## Overview

SalesPipe is a professional Customer Relationship Management (CRM) system designed for sales teams. It provides complete sales pipeline management including tracking leads, contacts, companies, and deals through customizable stages. The application features activity logging, reporting dashboards, team management, and data import/export capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Build Tool**: Vite for development and production builds

The frontend follows a page-based architecture with shared components. Key pages include Dashboard, Contacts, Companies, Deals, Activities, Reports, Search, Import, and Export. The application uses a sidebar layout with responsive design for mobile support.

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints under `/api/*` prefix
- **Authentication**: Replit Auth integration using OpenID Connect (OIDC) with Passport.js
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple

The server uses a modular structure with separate files for routes, storage operations, and authentication. The build process uses esbuild to bundle server code with selective dependency bundling for optimized cold starts.

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` for shared type definitions
- **Migrations**: Drizzle Kit for schema migrations (`drizzle-kit push`)
- **Validation**: Zod schemas for runtime validation, drizzle-zod for schema-to-validation integration

Key database tables:
- `users` and `sessions` - Authentication (required for Replit Auth)
- `companies` - Company/organization records
- `contacts` - Contact information with company relationships
- `deals` - Sales pipeline deals with stages (lead, qualified, proposal, negotiation, closed_won, closed_lost)
- `activities` - Activity logs (calls, emails, meetings, notes)
- `teamMembers` - CRM-specific user roles (sales_rep, manager, admin)

### Authentication Flow
Uses Replit Auth which provides:
- OIDC-based authentication
- Automatic user provisioning on first login
- Session persistence in PostgreSQL
- Protected route middleware via `isAuthenticated`

## Recent Changes (January 2026)

- Completed full CRM MVP implementation with all CRUD operations
- Integrated Replit Auth for secure authentication
- Implemented comprehensive dashboard with sales metrics
- Built pipeline view for deals with 6-stage workflow
- Added global search across contacts, companies, and deals
- Implemented CSV import/export functionality with field selection
- Created reports page with analytics charts and performance metrics
- Fixed search query parameter passing for proper backend integration
- Fixed export page state initialization to prevent render-time setState errors

## External Dependencies

### Database
- PostgreSQL database (required, connection via `DATABASE_URL` environment variable)
- Drizzle ORM for database operations
- connect-pg-simple for session storage

### Authentication
- Replit Auth (OIDC provider at `https://replit.com/oidc`)
- Passport.js with openid-client strategy
- Requires `SESSION_SECRET` and `REPL_ID` environment variables

### UI Libraries
- Radix UI primitives (comprehensive set for dialogs, menus, forms, etc.)
- Lucide React for icons
- react-hook-form with zod resolver for form handling
- date-fns for date formatting
- cmdk for command palette functionality

### Build & Development
- Vite with React plugin
- esbuild for server bundling
- Replit-specific Vite plugins for development (cartographer, dev-banner, runtime-error-modal)