# Ayubo Stay - Backend

Backend REST API for the Ayubo Stay project, built with Node.js, Express, and MongoDB (Atlas) using Mongoose.

## Tech Stack
- Node.js
- Express.js
- MongoDB Atlas + Mongoose
- dotenv for environment variables

## Getting Started

1. Clone the repository
   git clone <your-repo-url>
   cd server

2. Install dependencies
   npm install

3. Create a `.env` file in the root folder
   MONGO_URI=your_mongodb_connection_string
   PORT=4000

4. Run the server in development mode
   npm run dev

The API runs on http://localhost:4000

## Notes
- Never commit your `.env` file. It is listed in `.gitignore`.
