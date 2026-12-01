# Eventera - Full Stack Event Discovery Platform

A modern, full-stack event discovery platform built with React and Node.js.

## 🚀 Features

- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Event Management**: Complete CRUD operations for events
- **RSVP System**: Users can RSVP/un-RSVP to events
- **Search & Filters**: Advanced search by category, keyword, and location
- **User Dashboard**: Personalized dashboard showing RSVP'd events
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Dark/Light Mode**: Theme switching support
- **Real-time Updates**: Dynamic event data updates

## 🛠 Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Validator** for input validation
- **CORS** for cross-origin requests

### Frontend
- **React 18** with hooks
- **TailwindCSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **React Hook Form** for form handling
- **React Hot Toast** for notifications
- **Lucide React** for icons

## 📁 Project Structure

```
Eventera/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── server.js        # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/      # Page components
│   │   ├── contexts/   # React contexts
│   │   ├── services/   # API services
│   │   ├── utils/      # Utility functions
│   │   └── App.js      # Main app component
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB
- Git

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Eventera/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eventera?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```

   The backend will be running on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create `.env.local` file:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

   The frontend will be running on `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Events Endpoints
- `GET /api/events` - Get all events (with filters)
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create new event (protected)
- `PUT /api/events/:id` - Update event (protected, organizer only)
- `DELETE /api/events/:id` - Delete event (protected, organizer only)
- `POST /api/events/:id/rsvp` - RSVP to event (protected)
- `DELETE /api/events/:id/rsvp` - Cancel RSVP (protected)

### Users Endpoints
- `GET /api/users/dashboard` - Get user dashboard data
- `GET /api/users/my-events` - Get user's created events
- `GET /api/users/recommendations` - Get event recommendations
- `GET /api/users/stats` - Get user statistics

## 🎨 UI Components

### Key Components
- **Navbar**: Responsive navigation with theme toggle
- **EventCard**: Reusable event display component
- **ProtectedRoute**: Authentication guard component
- **Login/Signup**: Form components with validation

### Pages
- **Home**: Event discovery with search and filters
- **Dashboard**: User's RSVP'd events and recommendations
- **EventDetail**: Detailed event view with RSVP functionality
- **MyEvents**: User's created events management
- **CreateEvent**: Event creation form

## 🌐 Deployment

### Backend Deployment (Render/Heroku)

1. **Prepare for deployment**
   ```bash
   cd backend
   npm install --production
   ```

2. **Environment Variables**
   Set these in your deployment platform:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `NODE_ENV=production`
   - `FRONTEND_URL`

3. **Deploy to Render**
   - Connect your GitHub repository
   - Set build command: `npm install`
   - Set start command: `npm start`
   - Add environment variables

### Frontend Deployment (Vercel/Netlify)

1. **Build the project**
   ```bash
   cd frontend
   npm run build
   ```

2. **Environment Variables**
   Set `REACT_APP_API_URL` to your deployed backend URL

3. **Deploy to Vercel**
   - Connect your GitHub repository
   - Set build command: `npm run build`
   - Set output directory: `build`
   - Add environment variables

## 🔧 Configuration

### MongoDB Setup
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your environment variables

### JWT Secret
Generate a strong JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🤝 Support

If you have any questions or need help, please open an issue on GitHub.

---

**Eventera** - Discover amazing events and connect with your community! 🎉
