# NAN-Backend

Simple Node.js + MongoDB Atlas API.

## Setup

### 1. Get your database user and connection string
Ask the **admin** to:
- Create a database user for you in MongoDB Atlas
- Add your IP address to Atlas **Network Access**
- Share the **connection string** with you

It looks like this:
```
mongodb+srv://<user>:<password>@<cluster>.mongodb.net
```

### 2. Create your `.env` file
Copy the example file:
```bash
cp .env.example .env
```

Fill in your values:
```
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net"
DB_NAME=<your_name>
PORT=3000
```

- `MONGODB_URI`: the connection string from the admin
- `DB_NAME`: use your own name (e.g. `abhishek`). The database is created automatically when you add your first user, so you don't affect anyone else's data.

> Never commit `.env`. It is already in `.gitignore`.

### 3. Install and run
```bash
npm install
npm run dev
```

You should see:
```
Connected to MongoDB
Server running on http://localhost:3000
```

## APIs

### Create a user
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John", "email": "john@example.com"}'
```

### Get all users
```bash
curl http://localhost:3000/users
```
