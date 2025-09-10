# Eventra Backend

This is the backend API for Eventra, a full-stack event discovery platform.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment variables:
   ```bash
   cp env.example .env
   ```

3. Update `.env` with your MongoDB connection string and JWT secret

4. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `POST /api/events/:id/rsvp` - RSVP to event
- `DELETE /api/events/:id/rsvp` - Cancel RSVP

### Users
- `GET /api/users/dashboard` - Get dashboard data
- `GET /api/users/my-events` - Get user's events
- `GET /api/users/recommendations` - Get recommendations
- `GET /api/users/stats` - Get user stats

## Deployment

The backend is configured for deployment on Render or Heroku. Make sure to set all required environment variables in your deployment platform.
