# CareerPulse

A comprehensive MERN stack web application for career placement data visualization and interview resources management.

## Features

- **Authentication**: JWT-based authentication with Student and Admin/Mentor roles
- **Placement Data Visualization**: Interactive charts showing company-wise statistics, trends, and filters
- **Interview Resources**: Company-specific resources with CRUD operations
- **Mentor Resume Section**: Optional resume upload by mentors for student reference
- **Role-based Access**: Users can only modify their own data
- **Responsive Design**: Modern UI with Tailwind CSS
- **Real-time Updates**: Charts and data update automatically

## Tech Stack

- **Frontend**: React.js + Tailwind CSS + Chart.js
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT
- **File Upload**: Multer
- **Validation**: Express-validator
- **Deployment**: Frontend on Vercel, Backend on Render, MongoDB Atlas

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd careerpulse
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the `backend/` directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/careerpulse
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   NODE_ENV=development
   ```

4. **Start the application**
   ```bash
   npm run dev
   ```

   This will start both frontend (http://localhost:3000) and backend (http://localhost:5000) servers.

### Default Users

You can register new users through the registration page. The application supports three roles:
- **Student**: Can view all data and resources
- **Mentor**: Can add/edit/delete their own placement data and resources, upload resume
- **Admin**: Can manage all data and resources

## Project Structure

```
careerpulse/
├── backend/
│   ├── server.js
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── uploads/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.js
│   │   └── index.js
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get user profile

### Placement Data
- GET `/api/placements` - Get all placement data
- POST `/api/placements` - Create new placement data (Admin/Mentor only)
- PUT `/api/placements/:id` - Update placement data (Owner only)
- DELETE `/api/placements/:id` - Delete placement data (Owner only)

### Resources
- GET `/api/resources` - Get all resources
- POST `/api/resources` - Create new resource (Admin/Mentor only)
- PUT `/api/resources/:id` - Update resource (Owner only)
- DELETE `/api/resources/:id` - Delete resource (Owner only)

### Mentor Resumes
- GET `/api/mentor-resumes` - Get all mentor resumes
- POST `/api/mentor-resumes` - Upload mentor resume (Mentor only)
- PUT `/api/mentor-resumes/:id` - Update mentor resume (Owner only)
- DELETE `/api/mentor-resumes/:id` - Delete mentor resume (Owner only)




## Features in Detail

### Authentication & Authorization
- JWT-based authentication with secure token storage
- Role-based access control (Student, Mentor, Admin)
- Protected routes and API endpoints
- User profile management

### Placement Data Management
- Add, edit, delete placement statistics
- Company-wise, branch-wise, and year-wise filtering
- Interactive charts and visualizations
- Ownership-based data management

### Interview Resources
- Categorized resources (Questions, Tips, Experiences)
- Search and filter functionality
- Rich text content support
- Tag-based organization

### Mentor Resume System
- PDF resume upload with file validation
- Public/private visibility control
- Skills and experience tracking
- Download and view functionality

### Data Visualization
- Company-wise offer statistics
- Year-wise placement trends
- Branch and role distribution
- Average and highest package comparisons


