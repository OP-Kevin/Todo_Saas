# Role Based Multi-Tenant SaaS Backend API

## 📌 Project Overview

This project is a Role-Based Multi-Tenant SaaS Backend built using:

* Node.js
* Express.js
* MongoDB
* JWT Authentication
* Razorpay Payment Gateway
* Swagger API Documentation

The system supports:

* Super Admin
* Admin
* User

with organization-based access control and subscription plans.

---

# 🚀 Features

## 🔐 Authentication

* User Registration
* Login with JWT
* Email Verification
* Protected Routes
* Role-Based Access Control

---

## 👥 Roles

| Role        | Access               |
| ----------- | -------------------- |
| Super Admin | Full Access          |
| Admin       | Manage Organization  |
| User        | Personal Todo Access |

---

## 🏢 Department / Organization

* Create Department
* Assign Admin
* Add Employees
* Multi User Support

---

## ✅ Todo System

* Personal Todos
* Organization Based Access
* Plan Based Restrictions

---

## 💳 Subscription & Payments

* Razorpay Integration
* Plan Activation
* Gold & Prime Plans
* Organization Level Subscription

---

## 📧 Email System

* Email Verification
* Admin Invitation Mail
* Professional HTML Email Templates

---

# 🛠 Tech Stack

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* Nodemailer
* Razorpay
* Swagger UI

---

# 📁 Folder Structure

```bash
project
│
├── config
├── controllers
├── middleware
├── models
├── routes
├── utils
├── enums
├── .env
├── server.js
├── swagger.js
└── package.json
```

---

# ⚙️ Installation

## 1️⃣ Clone Project

```bash
git clone <repository-url>
```

---

## 2️⃣ Install Dependencies

```bash
npm install
```

---

## 3️⃣ Setup Environment Variables

Create `.env` file:

```env
PORT=5000

MONGO_URI=your_mongodb_url

JWT_SECRET=your_jwt_secret

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM="Todo API <noreply@todoapi.com>"

RAZORPAY_KEY_ID=your_key

RAZORPAY_KEY_SECRET=your_secret
```

> For Gmail, use a Google app password generated from your account and enable SMTP access.

---

# ▶️ Run Project

## Development Mode

```bash
npm run dev
```

---

# 📄 Swagger Documentation

Generate Swagger:

```bash
node swagger.js
```

Open Swagger UI:

```txt
http://localhost:5000/api-docs
```

---

# 🔑 API Modules

## Auth APIs

* Register
* Login
* Verify Email
* Current User
* Health Check

---

## Department APIs

* Create Department
* Assign Admin
* Add Employee

---

## Todo APIs

* Create Todo
* Get Todos

---

## Payment APIs

* Create Razorpay Order
* Activate Plan

---

## Plan APIs

* Create Plan

---

# 🔒 Middleware

* protect
* authorizeRoles
* checkPlan

---

# 👨‍💻 Author

Kevin Prajapati

---

# 📜 License

This project is for learning and development purposes.
