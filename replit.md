# Overview

This is a full-stack marketing hook generator application built for WarriorPlus info marketers. The application helps users generate psychological marketing hooks using OpenAI's GPT-4o model, with features for refining hooks based on urgency, curiosity, and benefits settings, and adapting hooks for different social media platforms (LinkedIn, Facebook, Email, TikTok, Instagram).

The application provides two input methods: a "Pathfinder" mode that parses structured marketing analysis from ChatGPT, and a manual input mode for direct data entry. Users can generate multiple hooks with psychological trigger classifications, copy them to clipboard, and adapt them for specific platforms with character limits and platform-specific notes.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management with custom query client configuration
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Form Handling**: React Hook Form with Zod schema validation via @hookform/resolvers

## Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints with JSON request/response format
- **Error Handling**: Centralized error middleware with status code mapping
- **Development**: Custom Vite integration for development mode with HMR support

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL (@neondatabase/serverless)
- **Fallback Storage**: In-memory storage implementation and Replit Database integration for API key storage
- **Session Management**: PostgreSQL session store using connect-pg-simple

## Authentication and Authorization
- **API Key Management**: OpenAI API key validation and secure storage
- **Key Validation**: Real-time API key testing against OpenAI's endpoints
- **Storage Strategy**: Multi-tier approach using Replit DB, environment variables, or in-memory fallback

## External Service Integrations

### OpenAI Integration
- **Model**: GPT-4o for hook generation and platform adaptation
- **API Client**: Official OpenAI Node.js SDK
- **Features**: Hook generation with psychological trigger classification, platform-specific adaptation
- **Error Handling**: Network failure detection and API key validation

### Development Tools
- **Replit Integration**: Cartographer plugin for development environment integration
- **Error Overlay**: Runtime error modal for development debugging
- **Build Process**: ESBuild for server bundling, Vite for client bundling

## Key Design Patterns
- **Shared Schema**: Zod schemas in `/shared` directory for type safety across frontend/backend
- **Service Layer**: Modular service architecture (OpenAI, Replit DB, Storage) with dependency injection
- **Component Composition**: Reusable UI components with prop-based configuration
- **Type Safety**: End-to-end TypeScript with strict configuration and path aliases

## Build and Deployment
- **Development**: Concurrent client/server development with Vite HMR
- **Production Build**: Static client build with server bundling to `/dist`
- **Asset Management**: Vite-based asset resolution with custom alias configuration
- **Environment**: NODE_ENV-based configuration switching