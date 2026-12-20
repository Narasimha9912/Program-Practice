# Programming Practice Platform

A modern, responsive full-stack web application built for students to practice Java programming questions, track learning progress, and explore core algorithms.

## Project Structure

```text
programming-practice-platform/
├── backend/                          # Java 21 + Spring Boot + JDBC + Maven
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/practice/platform/
│       │   ├── ProgrammingPracticeApplication.java
│       │   ├── config/CorsConfig.java
│       │   ├── controller/           # REST API endpoints
│       │   ├── service/              # Business logic & validation
│       │   ├── dao/                  # JDBC Data Access Objects
│       │   └── model/                # POJOs & DTOs
│       └── resources/application.properties
├── database/
│   └── programming_practice.sql      # MySQL schema + 9 categories + 36 questions
├── frontend/                         # Standalone HTML / CSS / JavaScript client
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/                              # Interactive React + Vite preview app
├── server.ts                         # Preview REST API server
└── README.md
```

## Features

- **Home Page**: Welcome banner, **Start Practicing** call to action, live summary metrics, and interactive cards for all 9 programming topics.
- **9 Programming Categories**: Java Basics, Variables and Data Types, If-Else Statements, Loops, Pattern Programs, Arrays, Strings, Searching and Sorting, and Basic Algorithms.
- **36 Java 21 Practice Questions**: Balanced Easy, Medium, and Hard problems with descriptions, sample input/output, collapsible hints, copyable Java 21 solutions, and completion tracking.
- **Search & Filters**: Search questions by title or topic, filter by category, difficulty, and completion status.
- **Full CRUD Management**: Create, read, update, and delete programming questions via REST APIs.
- **Progress Dashboard**: Total questions, completed questions, remaining questions, progress percentage ring, difficulty breakdown, category progress bars, student profile selector, and recent completions.

## Database Schema (`programming_practice`)

- `categories`: `id`, `name`, `description`, `display_order`
- `questions`: `id`, `category_id`, `title`, `difficulty`, `description`, `sample_input`, `sample_output`, `hint`, `solution`, `created_at`, `updated_at`
- `users`: `id`, `name`, `email`, `created_at`
- `progress`: `id`, `user_id`, `question_id`, `completed`, `completed_at`

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/categories?userId=1` | List all 9 categories with solved counts |
| `GET` | `/api/questions` | Search & filter questions (`search`, `categoryId`, `difficulty`, `status`) |
| `GET` | `/api/questions/{id}` | Get a single question by ID |
| `POST` | `/api/questions` | Create a new programming question |
| `PUT` | `/api/questions/{id}` | Update an existing question |
| `DELETE` | `/api/questions/{id}` | Delete a question |
| `POST` | `/api/progress/toggle` | Toggle completed status for a question |
| `GET` | `/api/dashboard?userId=1` | Get progress totals and category/difficulty stats |
| `GET` / `POST` | `/api/users` | List or create student profiles |

## Step-by-Step Guide to Run in VS Code

### Prerequisites
1. **Java 21 (JDK)** — verify with `java -version`
2. **Apache Maven 3.9+** — verify with `mvn -version`
3. **MySQL Server 8+**
4. **Visual Studio Code** with extensions:
   - *Extension Pack for Java*
   - *Spring Boot Extension Pack*
   - *Live Server* (by Ritwick Dey)

### Step 1: Set Up the MySQL Database
Open a terminal in VS Code and run:
```bash
mysql -u root -p < database/programming_practice.sql
```
This creates the `programming_practice` database, all 4 tables, 1 sample student, 9 categories, and 36 Java programming questions.

### Step 2: Configure MySQL Credentials
Open `backend/src/main/resources/application.properties` and update your username and password:
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### Step 3: Run the Spring Boot Backend
In the VS Code terminal:
```bash
cd backend
mvn spring-boot:run
```
The Java REST API starts at `http://localhost:8080`. Test it in your browser at:
`http://localhost:8080/api/categories`

### Step 4: Run the Standalone Frontend
1. Open `frontend/index.html` in VS Code.
2. Right-click inside the editor and select **Open with Live Server**.
3. The app opens at `http://127.0.0.1:5500` and connects directly to `http://localhost:8080/api`.

## License

MIT — Built for educational use and GitHub portfolio showcase.
