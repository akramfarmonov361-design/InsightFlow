# Overview

This is an AI chatbot platform designed for businesses in Uzbekistan. The platform allows users to create and manage AI-powered chatbots that can be integrated with Telegram, WhatsApp, and Instagram. Users can upload knowledge bases (PDF, DOCX, CSV, TXT files), manage conversations, and receive customer inquiries through multiple channels. The system includes a comprehensive admin panel for managing user requests and a real-time chat widget for website integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React + TypeScript**: Modern React application with TypeScript for type safety
- **Vite**: Fast build tool and development server
- **Tailwind CSS + shadcn/ui**: Utility-first CSS framework with pre-built component library
- **Wouter**: Lightweight client-side routing
- **React Query**: Server state management and caching
- **React Hook Form + Zod**: Form handling with schema validation

## Backend Architecture
- **Express.js**: Node.js web framework for REST API
- **WebSocket**: Real-time communication for live chat functionality
- **JWT Authentication**: Token-based authentication with role-based access control
- **Multer**: File upload handling for knowledge base documents
- **bcryptjs**: Password hashing and security

## Database Layer
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **Neon Database**: Serverless PostgreSQL database
- **Schema Design**: Comprehensive tables for users, conversations, messages, knowledge bases, bot configurations, and contact logs

## AI Integration
- **Google Gemini 1.5 Flash**: Primary AI provider for generating responses
- **OpenAI GPT**: Secondary AI provider (configurable)
- **Multi-language Support**: Uzbek (uz), Russian (ru), and English (en)
- **Knowledge Base Processing**: PDF, DOCX, CSV, and TXT file parsing and content extraction

## Real-time Communication
- **WebSocket Server**: Handles real-time chat widget functionality
- **Live Admin Panel**: Real-time notifications for new customer inquiries
- **Multi-channel Support**: Telegram bot, WhatsApp, Instagram integration

## Security & Authentication
- **JWT Tokens**: Secure authentication with role-based access (admin/user)
- **Password Encryption**: bcrypt hashing for secure password storage
- **Input Validation**: Zod schemas for comprehensive data validation
- **File Upload Security**: File type and size restrictions

## Multi-platform Integration
- **Telegram Bot API**: Webhook-based integration for Telegram bots
- **WhatsApp Business API**: Meta API integration for WhatsApp messaging
- **Instagram Messaging**: Support for Instagram direct messages
- **Webhook Endpoints**: Standardized webhook handling for all platforms

## Deployment Architecture
- **Development**: Replit-compatible development environment
- **Production**: Render.com deployment ready
- **Environment Variables**: Secure configuration management
- **Database Migrations**: Drizzle-kit for schema management

# External Dependencies

## Core Technologies
- **Node.js/Express**: Server runtime and web framework
- **React**: Frontend user interface library
- **PostgreSQL**: Primary database system
- **Neon Database**: Serverless PostgreSQL hosting

## AI Services
- **Google Gemini API**: Primary AI language model
- **OpenAI API**: Secondary AI provider option

## Communication Platforms
- **Telegram Bot API**: Bot creation and messaging
- **Meta WhatsApp Business API**: WhatsApp integration
- **Instagram Basic Display API**: Instagram messaging support

## Email Services
- **SendGrid**: Email delivery service for notifications
- **Nodemailer**: Email sending library with Gmail SMTP support

## File Processing
- **PDF-Extract**: PDF content extraction
- **Mammoth**: DOCX file processing
- **CSV-Parser**: CSV file handling

## Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety and development experience
- **Tailwind CSS**: Styling framework
- **shadcn/ui**: Component library

## Authentication & Security
- **jsonwebtoken**: JWT token generation and validation
- **bcryptjs**: Password hashing
- **multer**: File upload middleware

## Real-time Features
- **ws (WebSocket)**: Real-time communication
- **React Query**: Client-side state management