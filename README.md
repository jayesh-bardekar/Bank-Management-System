# Online Bank Management System

A full-stack Online Bank Management System developed using React.js, Spring Boot, Spring Security, JWT Authentication and MySQL.

## Features

### Customer Module
- Customer Registration and Login
- JWT Authentication
- View Account Details
- Check Account Balance
- Deposit Money
- Withdraw Money
- Transaction History
- Update Customer Profile

### Admin Module
- Secure Admin Login
- View All Customer Accounts
- Search Customer Accounts
- Update Customer Details
- Delete Customer Accounts

### Security
- JWT-based Authentication
- Role-Based Authorization
- BCrypt Password Encryption
- Account Ownership Verification
- Backend Input Validation

## Technology Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Axios
- React Router

**Backend**
- Java 17
- Spring Boot
- Spring MVC
- Spring Data JPA
- Hibernate
- Spring Security
- JWT

**Database**
- MySQL

**Tools**
- Eclipse IDE
- Visual Studio Code
- MySQL Workbench
- Git and GitHub

## Project Structure

```text
Bank_Management_System/
├── src/
│   ├── main/
│   │   ├── java/com/bank/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── entity/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── security/
│   │   │   └── service/
│   │   └── resources/
│   └── test/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── pom.xml
└── README.md
```

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/jayesh-bardekar/Bank-Management-System.git
```

### 2. Create MySQL Database

```sql
CREATE DATABASE bank_db;
```

### 3. Configure Backend

Create `application.properties` inside:

`src/main/resources/`

Configure your MySQL credentials and JWT secret using the provided `application.properties.example` template.

Also configure your admin email and password.

Never commit actual credentials or secrets.

### 4. Run Backend

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend URL:

`https://bank-management-system-qdae.onrender.com/api/bank/create`

### 5. Run Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/bank/create | Register Customer |
| POST | /api/bank/login | Customer Login |
| GET | /api/bank/account/{accno} | Account Details |
| PUT | /api/bank/deposit/{accno}/{amount} | Deposit |
| PUT | /api/bank/withdraw/{accno}/{amount} | Withdraw |
| GET | /api/bank/all | View All Accounts |
| PUT | /api/bank/update/{accno} | Update Account |
| DELETE | /api/bank/delete/{accno} | Delete Account |
| POST | /api/admin/login | Admin Login |

Protected endpoints require appropriate JWT authorization.

## Developer

**Jayesh Bardekar**

Java Full Stack Developer | MERN Stack Enthusiast

- GitHub: https://github.com/jayesh-bardekar
- LinkedIn: https://www.linkedin.com/in/jayesh-bardekar/

---

Developed as a Full Stack Bank Management System project.
