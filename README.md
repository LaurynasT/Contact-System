# Contact System

This project was developed during an internship at **Teltonika Academy**. It is a simple contact management system built with **Vue.js** and **PocketBase** as a backend solution.

## Tech Stack
- Frontend: Vue 3
- Backend / BaaS: PocketBase
- Language: Typescript / Vue

## Features
- Create new contacts, companies
- View contact, company list
- Edit existing contacts, companies
- Delete contacts, companies
- Register, Login pages
- Basic form validation

## Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/contact-system.git
cd contact-system
```
### 2. Install dependencies
```bash
npm install
```
### 3. Run the frontend
```bash
npm run dev
```

# PocketBase Setup

### 1. Start PocketBase
Download PocketBase:
https://pocketbase.io/
Then run:
```bash
./pocketbase serve
```
### 2. Open Admin Panel
```bash
http://127.0.0.1:8090/_/
```
### 3. Create contacts and companies collection

Contacts Collection (contacts)
Fields:

name 
email 
phone 
company 
created 

Companies Collection (companies)
Fields:

name → Text (required)
address → Text (optional)
created → Auto-generated (created timestamp)
