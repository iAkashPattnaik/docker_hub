"use client";

import { createContext, ReactNode, useContext, useState } from "react";
import { Instruction } from "./data";

export const DEFAULT_DOCKERFILE = `FROM node:20-alpine AS builder

# Set working directory for all subsequent instructions
WORKDIR /app

# Enable BuildKit cache mount for faster npm installs
ENV NODE_ENV=development

# Copy package files separately to cache dependencies
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \\
    npm ci

# Copy the rest of the application code
COPY . .

# Build the Next.js application
RUN npm run build

# Start a new, fresh stage for smaller production image
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Create a non-root user to run the app securely
RUN addgroup -g 1001 -S nodejs
RUN adduser -u 1001 -S nodejs -G nodejs
USER nodejs

# Copy only the necessary built files from the builder stage
COPY --from=builder --chown=nodejs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nodejs:nodejs /app/public ./public
COPY --from=builder --chown=nodejs:nodejs /app/.next/static ./.next/static

# Expose the standard port
EXPOSE 3000

# Define what actually runs when the container starts
CMD ["node", "server.js"]`;

interface AppState {
  activeInstruction: Instruction | null;
  setActiveInstruction: (i: Instruction | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategory: string | null;
  setActiveCategory: (c: string | null) => void;
  dockerfileContent: string;
  setDockerfileContent: (c: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeInstruction, setActiveInstruction] =
    useState<Instruction | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [dockerfileContent, setDockerfileContent] =
    useState(DEFAULT_DOCKERFILE);

  // If search query changes, and it doesn't match the current active category, maybe we clear category?
  // Let's keep it simple and independent.

  return (
    <AppContext.Provider
      value={{
        activeInstruction,
        setActiveInstruction,
        searchQuery,
        setSearchQuery,
        activeCategory,
        setActiveCategory,
        dockerfileContent,
        setDockerfileContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
