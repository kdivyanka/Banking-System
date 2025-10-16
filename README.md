# Banking System

A secure and efficient Banking System built with Java Servlets, JDBC, MySQL, and a clean web interface using HTML, CSS, and JavaScript.

## Features

- **Customer Management**: Register and manage customer accounts
- **Account Operations**: Create and manage bank accounts (Savings/Current)
- **Transaction Processing**: Perform deposits, withdrawals, and transfers
- **Transaction History**: View detailed transaction history
- **Balance Inquiry**: Check account balances
- **Responsive UI**: Clean and intuitive user interface

## Technologies Used

- **Backend**: Java Servlets, JDBC
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Database**: MySQL
- **Build Tool**: Maven
- **Web Server**: Apache Tomcat
- **JSON Processing**: Google Gson

## Prerequisites

- Java Development Kit (JDK) 11 or higher
- Apache Maven 3.6.0 or higher
- MySQL Server 8.0 or higher
- Apache Tomcat 9.0 or higher
- Git (for version control)

## Setup Instructions

### 1. Database Setup

1. Create a new MySQL database:
   ```sql
   CREATE DATABASE banking_system;
   ```

2. Import the database schema from `database/banking_system.sql`

3. Update database credentials in `src/main/java/com/banking/dao/DatabaseConnection.java`

### 2. Build the Project

```bash
mvn clean package
```

This will create a `BankingSystem.war` file in the `target` directory.

### 3. Deploy to Tomcat

1. Copy the generated `BankingSystem.war` to Tomcat's `webapps` directory
2. Start Tomcat server
3. Access the application at: `http://localhost:8080/BankingSystem/`

## Project Structure

```
src/
├── main/
│   ├── java/
│   │   └── com/
│   │       └── banking/
│   │           ├── dao/           # Data Access Objects
│   │           ├── model/         # Model classes
│   │           ├── service/       # Business logic
│   │           └── web/           # Servlets and web components
│   ├── resources/                # Configuration files
│   └── webapp/                   # Web application files
│       ├── css/                  # Stylesheets
│       ├── js/                   # JavaScript files
│       ├── WEB-INF/              # Web application configuration
│       └── index.jsp             # Entry point
└── test/                        # Test files
```

## API Endpoints

- `GET /api/accounts` - Get all accounts
- `GET /api/accounts/{accountNumber}` - Get account details
- `GET /api/accounts/{accountNumber}/transactions` - Get transaction history
- `POST /api/transactions/deposit` - Make a deposit
- `POST /api/transactions/withdraw` - Make a withdrawal
- `POST /api/transactions/transfer` - Transfer funds between accounts

## Screenshots

(Add screenshots of your application here)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built as a project for DELL campus placement drive
- Special thanks to all contributors

## Contact

Your Name - [@yourusername](https://github.com/yourusername)

Project Link: [https://github.com/yourusername/banking-system](https://github.com/yourusername/banking-system)

---

*This project was developed as part of a learning exercise and is not intended for production use without proper security audits and enhancements.*
