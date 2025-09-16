# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a simple React application demonstrating TanStack Query (React Query) usage. It's a minimal example that fetches GitHub repository data and displays it.

## Development Commands

- `npm install` - Install dependencies
- `npm run dev` - Start development server with Vite
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Architecture

**Single Page Application**: Basic React app with one main component that demonstrates data fetching.

**Key Technologies**:
- **React 19** with TypeScript
- **TanStack Query** for server state management and data fetching
- **Vite** for build tooling and development server
- **ESLint** for code linting (React and React Hooks rules)

**Code Structure**:
- `src/index.tsx` - Main application entry point containing:
  - `App` component with QueryClientProvider setup
  - `Example` component demonstrating useQuery hook
  - React app initialization

**Query Setup**: Single query fetching TanStack/query repository data from GitHub API, demonstrating basic loading states, error handling, and background refetching indicators.

**Development Tools**: React Query DevTools included for debugging queries in development.