# Vehicle Service Center Management System - Backend

A production-ready Node.js + Express + MongoDB backend for managing vehicle service centers. This system supports role-based access control, JWT authentication, and comprehensive service management capabilities.

## Features

- ✅ **User Authentication & Authorization** - JWT-based authentication with role-based access control
- ✅ **Customer Management** - CRUD operations for customers with search functionality
- ✅ **Vehicle Management** - Track multiple vehicles per customer
- ✅ **Service Bookings** - Create, manage, and cancel service appointments
- ✅ **Job Cards** - Detailed job management with technician assignment
- ✅ **Spare Parts Inventory** - Complete inventory management with low-stock detection
- ✅ **Invoice Management** - Auto-generated invoices with tax and discount calculations
- ✅ **Advanced Reporting** - Revenue reports, inventory summaries using MongoDB aggregation
- ✅ **Clean Architecture** - Modular structure with separation of concerns
- ✅ **Security** - bcrypt password hashing, CORS, input validation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Logging**: Morgan
- **Environment**: dotenv
- **CORS**: Enabled for cross-origin requests

## Project Structure

```
backend/
├── config/
│   └── db.js                 # Database connection
├── controllers/
│   ├── authController.js     # Authentication logic
│   ├── customerController.js # Customer CRUD
│   ├── vehicleController.js  # Vehicle CRUD
│   ├── serviceBookingController.js
│   ├── jobCardController.js
│   ├── sparePartController.js
│   ├── invoiceController.js
│   └── reportController.js   # Reports with aggregation
├── middleware/
│   ├── auth.js               # JWT verification
│   ├── rbac.js               # Role-based access control
│   └── errorHandler.js       # Centralized error handling
├── models/
│   ├── User.js
│   ├── Customer.js
│   ├── Vehicle.js
│   ├── ServiceBooking.js
│   ├── JobCard.js
│   ├── SparePart.js
│   ├── JobPartUsage.js
│   └── Invoice.js
├── routes/
│   ├── authRoutes.js
│   ├── customerRoutes.js
│   ├── vehicleRoutes.js
│   ├── serviceBookingRoutes.js
│   ├── jobCardRoutes.js
│   ├── sparePartRoutes.js
│   ├── invoiceRoutes.js
│   └── reportRoutes.js
├── utils/
│   ├── validators.js         # Input validation
│   └── responseHandler.js    # Consistent responses
├── .env.example
├── package.json
├── server.js                 # Entry point
└── README.md
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables**
   Edit `.env` file with your settings:
   ```
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/vehicle-service-center
   JWT_SECRET=your_secret_key_change_this_in_production
   JWT_EXPIRE=7d
   ```

5. **Start the server**
   
   **Development mode** (with auto-reload):
   ```bash
   npm run dev
   ```
   
   **Production mode**:
   ```bash
   npm start
   ```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (Admin only)
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/change-password` - Change password (Protected)

### Customers
- `POST /api/customers` - Create customer
- `GET /api/customers` - Get all customers (paginated)
- `GET /api/customers/:id` - Get single customer
- `GET /api/customers/search?query=...` - Search customers
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer (Admin)

### Vehicles
- `POST /api/vehicles` - Create vehicle
- `GET /api/vehicles` - Get all vehicles (paginated)
- `GET /api/vehicles/:id` - Get single vehicle
- `GET /api/vehicles/customer/:customerId` - Get customer's vehicles
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle (Admin)

### Service Bookings
- `POST /api/service-bookings` - Create booking
- `GET /api/service-bookings` - Get all bookings (paginated)
- `GET /api/service-bookings/:id` - Get single booking
- `PUT /api/service-bookings/:id` - Update booking
- `PUT /api/service-bookings/:id/cancel` - Cancel booking
- `DELETE /api/service-bookings/:id` - Delete booking (Admin)

### Job Cards
- `POST /api/job-cards` - Create job card
- `GET /api/job-cards` - Get all job cards (paginated)
- `GET /api/job-cards/:id` - Get single job card
- `PUT /api/job-cards/:id` - Update job card
- `POST /api/job-cards/:id/add-note` - Add technician note
- `POST /api/job-cards/:id/add-parts` - Add parts to job card
- `DELETE /api/job-cards/:id` - Delete job card (Admin)

### Spare Parts
- `POST /api/spare-parts` - Create spare part (Admin)
- `GET /api/spare-parts` - Get all spare parts (paginated)
- `GET /api/spare-parts/:id` - Get single spare part
- `GET /api/spare-parts/low-stock/list` - Get low stock items
- `GET /api/spare-parts/search?query=...` - Search spare parts
- `PUT /api/spare-parts/:id` - Update spare part (Admin)
- `PUT /api/spare-parts/:id/update-stock` - Update stock quantity (Admin)
- `DELETE /api/spare-parts/:id` - Delete spare part (Admin)

### Invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices` - Get all invoices (paginated)
- `GET /api/invoices/:id` - Get single invoice
- `PUT /api/invoices/:id` - Update invoice (Admin)
- `PUT /api/invoices/:id/update-payment` - Update payment status
- `DELETE /api/invoices/:id` - Delete invoice (Admin)

### Reports (Admin only)
- `GET /api/reports/daily-revenue?date=YYYY-MM-DD` - Daily revenue
- `GET /api/reports/monthly-revenue?year=YYYY&month=M` - Monthly revenue
- `GET /api/reports/inventory-summary` - Inventory summary
- `GET /api/reports/completed-jobs` - Completed jobs report
- `GET /api/reports/revenue-by-service` - Revenue breakdown by service type
- `GET /api/reports/top-spare-parts?limit=10` - Top spare parts used

## User Roles

The system supports four roles with different access levels:

1. **ADMIN** - Full system access, can manage users, configurations
2. **SERVICE_ADVISOR** - Can create bookings, manage customers, create invoices
3. **TECHNICIAN** - Can work on job cards, add notes
4. **CUSTOMER** - Limited access to own bookings and vehicles

## Authentication

All protected endpoints require a JWT token. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Database Models

### User
- firstName, lastName, email, phone
- password (hashed with bcrypt)
- role (ADMIN, SERVICE_ADVISOR, TECHNICIAN, CUSTOMER)
- isActive (boolean)

### Customer
- firstName, lastName, email, phone
- address (street, city, state, zipCode, country)
- Linked to User (optional)

### Vehicle
- registrationNumber (unique), make, model, year
- color, VIN, engineNumber, fuelType, mileage
- customerId (reference to Customer)

### ServiceBooking
- customerId, vehicleId (references)
- bookingDate, serviceType, description
- status (PENDING, CONFIRMED, CANCELLED, COMPLETED)
- advisorId (assigned service advisor)

### JobCard
- jobCardNumber (auto-generated)
- bookingId, vehicleId, technicianId (references)
- status (IN_PROGRESS, WAITING_PARTS, COMPLETED, CLOSED)
- laborCost, technicianNotes[], partsUsed[]

### SparePart
- partCode (unique), partName, description
- unitPrice, quantity, reorderLevel
- supplier info, category
- isActive flag

### JobPartUsage
- jobCardId, partId (references)
- quantityUsed, unitPrice, totalPrice (calculated)

### Invoice
- invoiceNumber (auto-generated)
- jobCardId, customerId, vehicleId (references)
- laborCost, partsTotalCost
- taxRate, taxAmount, discount
- totalAmount (calculated)
- paymentStatus (PENDING, PAID, PARTIALLY_PAID, REFUNDED)

## Error Handling

All errors are handled centrally and return consistent response format:

```json
{
  "success": false,
  "message": "Error message",
  "stack": "Stack trace (development only)"
}
```

## Response Format

Successful responses:

```json
{
  "success": true,
  "message": "Operation message",
  "data": {}
}
```

Paginated responses:

```json
{
  "success": true,
  "message": "Data fetched",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

## Security Features

- **Password Hashing**: Passwords are hashed using bcryptjs with 10 salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Middleware-based access control
- **Input Validation**: express-validator for all inputs
- **CORS Protection**: CORS enabled with configurable origins
- **Error Messages**: Generic error messages in production
- **No Hardcoded Secrets**: All sensitive data in environment variables

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon for automatic server restart on file changes.

### Database Connection

Update `MONGO_URI` in `.env` for different environments:

- Local: `mongodb://localhost:27017/vehicle-service-center`
- Atlas: `mongodb+srv://username:password@cluster.mongodb.net/vehicle-service-center?retryWrites=true&w=majority`

## Deployment

### Environment Setup

1. Set `NODE_ENV=production` in .env
2. Generate a strong `JWT_SECRET`
3. Configure production `MONGO_URI`
4. Use appropriate `PORT` (e.g., 3000)

### Production Deployment

```bash
npm install
npm start
```

## Contributing

1. Follow the existing code structure
2. Use async/await for asynchronous operations
3. Handle errors properly with try-catch
4. Add validation for all inputs
5. Write clear comments for complex logic

## License

ISC

## Support

For issues or questions, please refer to the documentation or contact the development team.

---

**Note**: This is a production-ready backend template. Ensure proper environment configuration and security measures before deploying to production.
