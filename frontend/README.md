# Eventra Frontend

This is the React frontend for Eventra, a full-stack event discovery platform.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create environment file:
   ```bash
   echo "REACT_APP_API_URL=http://localhost:5000/api" > .env.local
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## Features

- **Modern UI**: Built with TailwindCSS and modern design principles
- **Responsive Design**: Works on desktop and mobile devices
- **Dark/Light Mode**: Theme switching support
- **Authentication**: Login/signup with form validation
- **Event Discovery**: Search, filter, and browse events
- **RSVP System**: RSVP/un-RSVP to events
- **User Dashboard**: Personalized event management
- **Real-time Updates**: Dynamic data updates

## Pages

- **Home** (`/`) - Event discovery with search and filters
- **Login** (`/login`) - User authentication
- **Signup** (`/signup`) - User registration
- **Dashboard** (`/dashboard`) - User's RSVP'd events
- **My Events** (`/my-events`) - User's created events
- **Event Detail** (`/event/:id`) - Detailed event view
- **Create Event** (`/create-event`) - Event creation form

## Components

- **Navbar** - Responsive navigation with theme toggle
- **EventCard** - Reusable event display component
- **ProtectedRoute** - Authentication guard
- **Login/Signup** - Form components with validation

## Environment Variables

- `REACT_APP_API_URL` - Backend API URL

## Deployment

The frontend is configured for deployment on Vercel or Netlify. Make sure to set the `REACT_APP_API_URL` environment variable to your deployed backend URL.
