# Lost and Found Portal

## Project Overview

The Lost and Found Portal is a backend application designed to help students and staff report lost and found items, submit ownership claims, and manage item recovery within a college campus.

The system provides secure authentication, role-based authorization, claim verification, and automatic archiving of unclaimed items.

## Problem Statement

Students frequently lose personal belongings on college campuses. Traditional lost and found systems rely on manual communication and record keeping, making it difficult to recover belongings and verify their rightful owners.

## Proposed Solution

Develop a centralized Lost and Found Portal that allows users to report items, submit ownership claims, and enables authorized staff to verify claims securely.

## Technology Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- node-cron
- express-validator
- Helmet
- express-rate-limit
- dotenv
- CORS

## Key Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Role-based authorization
- Lost and found item management
- Ownership claim management
- Staff claim verification
- Automatic archiving of expired items
- Input validation
- Global error handling
- API rate limiting
- Security-related HTTP headers

## Business Rules

### Access Rule

Only authorized staff members can approve or reject ownership claims.

### Data Rule

An item is marked as claimed only after a staff member approves a claim. Only one claim can be approved for an item. Competing pending claims are rejected when a claim is approved.

### Limit Rule

Unclaimed items are automatically archived after 30 days using a scheduled background job.

## User Roles

### Student

- Register and log in
- Report lost or found items
- View available items
- Manage their own reported items
- Submit ownership claims
- View their own claims
- Update or withdraw pending claims

### Staff

- Access authorized staff endpoints
- View submitted claims
- Approve or reject pending claims
- View archived items

## Project Structure

```text
backend/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── itemController.js
│   └── claimController.js
├── jobs/
│   └── archiveItems.js
├── middleware/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   ├── validateMiddleware.js
│   ├── errorMiddleware.js
│   └── securityMiddleware.js
├── models/
│   ├── User.js
│   ├── Item.js
│   └── Claim.js
├── routes/
│   ├── authRoutes.js
│   ├── itemRoutes.js
│   └── claimRoutes.js
├── utils/
│   ├── generateToken.js
│   └── itemAge.js
├── validators/
│   ├── authValidator.js
│   ├── itemValidator.js
│   └── claimValidator.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Installation and Setup

### 1. Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Never commit the actual `.env` file to version control.

### 4. Start the Server

```bash
node server.js
```

For development:

```bash
npx nodemon server.js
```

The server runs at:

```text
http://localhost:5000
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new student |
| POST | /api/auth/login | Login and receive JWT |
| GET | /api/auth/me | Get authenticated user profile |
| GET | /api/auth/staff-check | Verify staff access |

### Items

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/items | Report an item |
| GET | /api/items | Retrieve items |
| GET | /api/items/:id | Retrieve a specific item |
| PATCH | /api/items/:id | Update an item |
| DELETE | /api/items/:id | Delete an item |
| GET | /api/items/archived | Retrieve archived items (staff only) |

### Claims

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/claims | Submit a claim |
| GET | /api/claims | Retrieve authorized claims |
| GET | /api/claims/:id | Retrieve a specific claim |
| PATCH | /api/claims/:id | Update a pending claim |
| DELETE | /api/claims/:id | Withdraw a pending claim |
| PATCH | /api/claims/:id/verify | Approve or reject a claim (staff only) |

## Authentication

Protected endpoints require a JWT in the Authorization header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Public registration creates student accounts. Staff privileges must be assigned through a trusted administrative process.

## Database Collections

### Users

Stores user information, hashed passwords and assigned roles.

### Items

Stores lost and found item information, reporter details, item status and timestamps.

### Claims

Stores ownership claims, claimant details, claim status and staff verification information.

## Security Features

- Password hashing using bcryptjs
- JWT-based authentication
- Role-based access control
- Request input validation
- MongoDB ID validation
- Protected environment variables
- Helmet security headers
- API rate limiting
- JSON request size limits
- Centralized error handling

## HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid credentials |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Resource conflict |
| 413 | Request body too large |
| 429 | Too many requests |
| 500 | Internal server error |

## Team Members and Responsibilities

| Name | Registration Number | Responsibility |
|---|---|---|
| B. Srinath | 252U1R9018 | Server setup, MongoDB connection, user model, registration and password hashing |
| G. Meghana | 252U1R9040 | Login and JWT token generation |
| G. Santosh | 252U1R9038 | Authentication middleware, authorization and Access rule |
| D. Tharun | 252U1R9028 | Main record CRUD operations and Limit rule |
| A. Lasya | 252U1R9005 | Data rule, validation, error handling, testing and documentation |

## Testing Status

Core authentication, item management, claim management and business-rule workflows were tested during development.

Additional Postman regression testing after validation and security improvements is pending.

## Future Enhancements

- React-based frontend
- Image uploads for reported items
- Advanced search and filtering
- Email notifications
- Staff dashboard
- Deployment to a cloud platform

## Conclusion

The Lost and Found Portal provides a structured backend solution for managing lost and found items within a college campus. It combines authentication, database management, ownership verification and automated archiving to simplify the item recovery process.

---

Developed as a college academic project.