
const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();
const PORT = 3000;

// =============================
// MIDDLEWARE
// =============================

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// =============================
// MYSQL CONNECTION
// =============================

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Vaishu@12",
    database: "book_inventory"
});

db.connect((err) => {

    if (err) {
        console.log("MySQL connection failed:", err.message);
    } else {
        console.log("MySQL connected successfully!");
    }

});

// =============================
// TEST
// =============================

app.get("/api/test", (req, res) => {

    res.json({
        message: "Backend is working!"
    });

});

// =============================
// GET ALL BOOKS
// =============================

app.get("/api/books", (req, res) => {

    db.query(
        "SELECT * FROM books",
        (err, results) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            res.json(results);

        }
    );

});

// =============================
// REGISTER
// =============================

app.post("/api/register", (req, res) => {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {

        return res.status(400).json({
            message: "All fields are required."
        });

    }

    const sql = `
        INSERT INTO users
        (name, email, password, role)
        VALUES (?, ?, ?, 'USER')
    `;

    db.query(
        sql,
        [name, email, password],
        (err, result) => {

            if (err) {

                if (err.code === "ER_DUP_ENTRY") {

                    return res.status(400).json({
                        message: "Email already registered."
                    });

                }

                return res.status(500).json({
                    message: err.message
                });

            }

            res.json({
                message: "Registration successful!",
                user_id: result.insertId
            });

        }
    );

});

// =============================
// LOGIN
// =============================

app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {

        return res.status(400).json({
            message: "Email and password are required."
        });

    }

    const sql = `
        SELECT
            user_id,
            name,
            email,
            role
        FROM users
        WHERE email = ?
        AND password = ?
    `;

    db.query(
        sql,
        [email, password],
        (err, results) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            if (results.length === 0) {

                return res.status(401).json({
                    message: "Invalid email or password."
                });

            }

            res.json({
                message: "Login successful!",
                user: results[0]
            });

        }
    );

});

// =============================
// RESERVE BOOK
// =============================

app.post("/api/reservations", (req, res) => {

    const { user_id, book_id } = req.body;

    if (!user_id || !book_id) {

        return res.status(400).json({
            message: "User ID and Book ID are required."
        });

    }

    const checkBook = `
        SELECT *
        FROM books
        WHERE book_id = ?
    `;

    db.query(
        checkBook,
        [book_id],
        (err, books) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            if (books.length === 0) {

                return res.status(404).json({
                    message: "Book not found."
                });

            }

            if (books[0].available_quantity <= 0) {

                return res.status(400).json({
                    message: "Book is currently unavailable."
                });

            }

            const insertReservation = `
                INSERT INTO reservations
                (user_id, book_id)
                VALUES (?, ?)
            `;

            db.query(
                insertReservation,
                [user_id, book_id],
                (err) => {

                    if (err) {

                        return res.status(500).json({
                            message: err.message
                        });

                    }

                    const updateBook = `
                        UPDATE books
                        SET available_quantity =
                            available_quantity - 1
                        WHERE book_id = ?
                    `;

                    db.query(
                        updateBook,
                        [book_id],
                        (err) => {

                            if (err) {

                                return res.status(500).json({
                                    message: err.message
                                });

                            }

                            res.json({
                                message:
                                    "Book reserved successfully!"
                            });

                        }
                    );

                }
            );

        }
    );

});

// =============================
// ISSUE BOOK
// =============================

app.post("/api/transactions/issue", (req, res) => {

    const { user_id, book_id } = req.body;

    if (!user_id || !book_id) {

        return res.status(400).json({
            message: "User ID and Book ID are required."
        });

    }

    const checkBook = `
        SELECT *
        FROM books
        WHERE book_id = ?
    `;

    db.query(
        checkBook,
        [book_id],
        (err, books) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            if (books.length === 0) {

                return res.status(404).json({
                    message: "Book not found."
                });

            }

            const book = books[0];

            if (book.available_quantity <= 0) {

                return res.status(400).json({
                    message: "Book is currently unavailable."
                });

            }

            const insertTransaction = `
                INSERT INTO transactions
                (user_id, book_id, issue_date, status)
                VALUES (?, ?, CURDATE(), 'ISSUED')
            `;

            db.query(
                insertTransaction,
                [user_id, book_id],
                (err) => {

                    if (err) {

                        return res.status(500).json({
                            message: err.message
                        });

                    }

                    const updateBook = `
                        UPDATE books
                        SET available_quantity =
                            available_quantity - 1
                        WHERE book_id = ?
                    `;

                    db.query(
                        updateBook,
                        [book_id],
                        (err) => {

                            if (err) {

                                return res.status(500).json({
                                    message: err.message
                                });

                            }

                            res.json({
                                message:
                                    "Book issued successfully!"
                            });

                        }
                    );

                }
            );

        }
    );

});

// =============================
// RETURN BOOK
// =============================

app.post("/api/transactions/return", (req, res) => {

    const { user_id, book_id } = req.body;

    if (!user_id || !book_id) {

        return res.status(400).json({
            message: "User ID and Book ID are required."
        });

    }

    const checkTransaction = `
        SELECT *
        FROM transactions
        WHERE user_id = ?
        AND book_id = ?
        AND status = 'ISSUED'
        ORDER BY transaction_id DESC
        LIMIT 1
    `;

    db.query(
        checkTransaction,
        [user_id, book_id],
        (err, transactions) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            if (transactions.length === 0) {

                return res.status(400).json({
                    message:
                        "No active issued book found."
                });

            }

            const transaction = transactions[0];

            const updateTransaction = `
                UPDATE transactions
                SET return_date = CURDATE(),
                    status = 'RETURNED'
                WHERE transaction_id = ?
            `;

            db.query(
                updateTransaction,
                [transaction.transaction_id],
                (err) => {

                    if (err) {

                        return res.status(500).json({
                            message: err.message
                        });

                    }

                    const updateBook = `
                        UPDATE books
                        SET available_quantity =
                            available_quantity + 1
                        WHERE book_id = ?
                    `;

                    db.query(
                        updateBook,
                        [book_id],
                        (err) => {

                            if (err) {

                                return res.status(500).json({
                                    message: err.message
                                });

                            }

                            res.json({
                                message:
                                    "Book returned successfully!"
                            });

                        }
                    );

                }
            );

        }
    );

});

// =============================
// GET USER RESERVATIONS
// =============================

app.get("/api/reservations/:userId", (req, res) => {

    const userId = req.params.userId;

    const sql = `
        SELECT
            reservations.reservation_id,
            books.title,
            books.author,
            books.category,
            reservations.reservation_date,
            reservations.status
        FROM reservations
        JOIN books
            ON reservations.book_id = books.book_id
        WHERE reservations.user_id = ?
        ORDER BY reservations.reservation_date DESC
    `;

    db.query(
        sql,
        [userId],
        (err, results) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            res.json(results);

        }
    );

});

// =============================
// GET USER TRANSACTION HISTORY
// =============================

app.get("/api/transactions/:userId", (req, res) => {

    const userId = req.params.userId;

    const sql = `
        SELECT
            transactions.transaction_id,
            books.title,
            books.author,
            transactions.issue_date,
            transactions.return_date,
            transactions.status
        FROM transactions
        JOIN books
            ON transactions.book_id = books.book_id
        WHERE transactions.user_id = ?
        ORDER BY transactions.transaction_id DESC
    `;

    db.query(
        sql,
        [userId],
        (err, results) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            res.json(results);

        }
    );

});

// =====================================================
// ADMIN - ADD BOOK
// =====================================================

app.post("/api/admin/books", (req, res) => {

    const {
        user_id,
        title,
        author,
        category,
        quantity
    } = req.body;

    if (
        !user_id ||
        !title ||
        !author ||
        !category ||
        quantity === undefined
    ) {

        return res.status(400).json({
            message: "All book fields are required."
        });

    }

    if (Number(quantity) <= 0) {

        return res.status(400).json({
            message: "Quantity must be greater than 0."
        });

    }

    const checkAdmin = `
        SELECT role
        FROM users
        WHERE user_id = ?
    `;

    db.query(
        checkAdmin,
        [user_id],
        (err, users) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            if (users.length === 0) {

                return res.status(404).json({
                    message: "User not found."
                });

            }

            if (users[0].role !== "ADMIN") {

                return res.status(403).json({
                    message:
                        "Access denied. Admin only."
                });

            }

            const insertBook = `
                INSERT INTO books
                (
                    title,
                    author,
                    category,
                    quantity,
                    available_quantity
                )
                VALUES (?, ?, ?, ?, ?)
            `;

            db.query(
                insertBook,
                [
                    title,
                    author,
                    category,
                    Number(quantity),
                    Number(quantity)
                ],
                (err, result) => {

                    if (err) {

                        return res.status(500).json({
                            message: err.message
                        });

                    }

                    res.json({
                        message:
                            "Book added successfully!",
                        book_id:
                            result.insertId
                    });

                }
            );

        }
    );

});

// =====================================================
// ADMIN - EDIT BOOK
// =====================================================

app.put("/api/admin/books/:bookId", (req, res) => {

    const bookId = req.params.bookId;

    const {
        user_id,
        title,
        author,
        category,
        quantity
    } = req.body;

    if (
        !user_id ||
        !title ||
        !author ||
        !category ||
        quantity === undefined
    ) {

        return res.status(400).json({
            message: "All book fields are required."
        });

    }

    if (Number(quantity) <= 0) {

        return res.status(400).json({
            message: "Quantity must be greater than 0."
        });

    }

    const checkAdmin = `
        SELECT role
        FROM users
        WHERE user_id = ?
    `;

    db.query(
        checkAdmin,
        [user_id],
        (err, users) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            if (users.length === 0) {

                return res.status(404).json({
                    message: "User not found."
                });

            }

            if (users[0].role !== "ADMIN") {

                return res.status(403).json({
                    message:
                        "Access denied. Admin only."
                });

            }

            const getBook = `
                SELECT
                    quantity,
                    available_quantity
                FROM books
                WHERE book_id = ?
            `;

            db.query(
                getBook,
                [bookId],
                (err, books) => {

                    if (err) {

                        return res.status(500).json({
                            message: err.message
                        });

                    }

                    if (books.length === 0) {

                        return res.status(404).json({
                            message: "Book not found."
                        });

                    }

                    const oldQuantity =
                        Number(books[0].quantity);

                    const oldAvailable =
                        Number(
                            books[0].available_quantity
                        );

                    const unavailableCopies =
                        oldQuantity - oldAvailable;

                    const newQuantity =
                        Number(quantity);

                    const newAvailable =
                        newQuantity - unavailableCopies;

                    if (newAvailable < 0) {

                        return res.status(400).json({
                            message:
                                "Quantity cannot be less than currently issued/reserved copies."
                        });

                    }

                    const updateBook = `
                        UPDATE books
                        SET
                            title = ?,
                            author = ?,
                            category = ?,
                            quantity = ?,
                            available_quantity = ?
                        WHERE book_id = ?
                    `;

                    db.query(
                        updateBook,
                        [
                            title,
                            author,
                            category,
                            newQuantity,
                            newAvailable,
                            bookId
                        ],
                        (err) => {

                            if (err) {

                                return res.status(500).json({
                                    message: err.message
                                });

                            }

                            res.json({
                                message:
                                    "Book updated successfully!"
                            });

                        }
                    );

                }
            );

        }
    );

});

// =====================================================
// ADMIN - DELETE BOOK
// =====================================================

app.delete("/api/admin/books/:bookId", (req, res) => {

    const bookId = req.params.bookId;
    const { user_id } = req.body;

    if (!user_id) {

        return res.status(400).json({
            message: "User ID is required."
        });

    }

    // Check whether user is ADMIN
    const checkAdmin = `
        SELECT role
        FROM users
        WHERE user_id = ?
    `;

    db.query(
        checkAdmin,
        [user_id],
        (err, users) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            if (users.length === 0) {

                return res.status(404).json({
                    message: "User not found."
                });

            }

            if (users[0].role !== "ADMIN") {

                return res.status(403).json({
                    message: "Access denied. Admin only."
                });

            }

            // Check whether book exists
            const checkBook = `
                SELECT
                    book_id,
                    title,
                    quantity,
                    available_quantity
                FROM books
                WHERE book_id = ?
            `;

            db.query(
                checkBook,
                [bookId],
                (err, books) => {

                    if (err) {

                        return res.status(500).json({
                            message: err.message
                        });

                    }

                    if (books.length === 0) {

                        return res.status(404).json({
                            message: "Book not found."
                        });

                    }

                    const totalQuantity =
                        Number(books[0].quantity);

                    const availableQuantity =
                        Number(
                            books[0].available_quantity
                        );

                    // Do not delete a book if
                    // some copies are unavailable
                    if (
                        availableQuantity <
                        totalQuantity
                    ) {

                        return res.status(400).json({
                            message:
                                "This book cannot be deleted because some copies are currently issued or reserved."
                        });

                    }

                    // Delete book
                    const deleteBook = `
                        DELETE FROM books
                        WHERE book_id = ?
                    `;

                    db.query(
                        deleteBook,
                        [bookId],
                        (err) => {

                            if (err) {

                                return res.status(500).json({
                                    message: err.message
                                });

                            }

                            res.json({
                                message:
                                    "Book deleted successfully!"
                            });

                        }
                    );

                }
            );

        }
    );

});

// =============================
// START SERVER
// =============================
// =====================================================
// ADMIN - GET ALL USERS
// =====================================================

app.get("/api/admin/users/:userId", (req, res) => {

    const adminUserId = Number(req.params.userId);

    // Check whether the requesting user is an admin
    db.query(
        "SELECT role FROM users WHERE user_id = ?",
        [adminUserId],
        (error, adminResult) => {

            if (error) {
                console.log("Admin check error:", error);
                return res.status(500).json({
                    message: "Database error."
                });
            }

            if (adminResult.length === 0) {
                return res.status(403).json({
                    message: "Admin user not found."
                });
            }

            if (adminResult[0].role !== "ADMIN") {
                return res.status(403).json({
                    message: "Access denied. Admin only."
                });
            }

            // Get all users
            db.query(
                "SELECT user_id, name, email, role FROM users ORDER BY user_id",
                (error, users) => {

                    if (error) {
                        console.log("Users loading error:", error);

                        return res.status(500).json({
                            message: "Unable to load users."
                        });
                    }

                    res.json(users);

                }
            );

        }
    );

});
// =====================================================
// ADMIN - ADD USER
// =====================================================

app.post("/api/admin/users", (req, res) => {

    const {
        admin_user_id,
        name,
        email,
        password,
        role
    } = req.body;

    if (
        !admin_user_id ||
        !name ||
        !email ||
        !password ||
        !role
    ) {
        return res.status(400).json({
            message: "All user fields are required."
        });
    }

    if (role !== "USER" && role !== "ADMIN") {
        return res.status(400).json({
            message: "Role must be USER or ADMIN."
        });
    }

    // Check whether requesting user is ADMIN
    db.query(
        "SELECT role FROM users WHERE user_id = ?",
        [admin_user_id],
        (err, adminResult) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (adminResult.length === 0) {
                return res.status(403).json({
                    message: "Admin user not found."
                });
            }

            if (adminResult[0].role !== "ADMIN") {
                return res.status(403).json({
                    message: "Access denied. Admin only."
                });
            }

   const sql = `
    INSERT INTO users
    (name, email, password, role)
    VALUES (?, ?, ?, ?)
`;
            db.query(
                sql,
                [name, email, password, role],
                (err, result) => {

                    if (err) {

                        if (err.code === "ER_DUP_ENTRY") {
                            return res.status(400).json({
                                message: "Email already registered."
                            });
                        }

                        return res.status(500).json({
                            message: err.message
                        });
                    }

                    res.json({
                        message: "User added successfully!",
                        user_id: result.insertId
                    });

                }
            );

        }
    );

});


// =====================================================
// ADMIN - EDIT USER
// =====================================================

app.put("/api/admin/users/:targetUserId", (req, res) => {

    const targetUserId = Number(req.params.targetUserId);

    const {
        admin_user_id,
        name,
        email,
        password,
        role
    } = req.body;

    if (
        !admin_user_id ||
        !name ||
        !email ||
        !role
    ) {
        return res.status(400).json({
            message: "Name, email and role are required."
        });
    }

    if (role !== "USER" && role !== "ADMIN") {
        return res.status(400).json({
            message: "Role must be USER or ADMIN."
        });
    }

    // Check admin
    db.query(
        "SELECT role FROM users WHERE user_id = ?",
        [admin_user_id],
        (err, adminResult) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (adminResult.length === 0) {
                return res.status(403).json({
                    message: "Admin user not found."
                });
            }

            if (adminResult[0].role !== "ADMIN") {
                return res.status(403).json({
                    message: "Access denied. Admin only."
                });
            }

            // Check target user
            db.query(
                "SELECT * FROM users WHERE user_id = ?",
                [targetUserId],
                (err, users) => {

                    if (err) {
                        return res.status(500).json({
                            message: err.message
                        });
                    }

                    if (users.length === 0) {
                        return res.status(404).json({
                            message: "User not found."
                        });
                    }

                    let sql;
                    let values;

                    // If password is provided, update password too
                    if (password && password.trim() !== "") {

                      sql = `
    UPDATE users
    SET
        name = ?,
        email = ?,
        password = ?,
        role = ?
    WHERE user_id = ?
`;
                        values = [
                            name,
                            email,
                            password,
                            role,
                            targetUserId
                        ];

                    } else {

                        sql = `
                            UPDATE users
                            SET
                                name = ?,
                                email = ?,
                                role = ?
                            WHERE user_id = ?
                        `;

                        values = [
                            name,
                            email,
                            role,
                            targetUserId
                        ];

                    }

                    db.query(
                        sql,
                        values,
                        (err) => {

                            if (err) {

                                if (err.code === "ER_DUP_ENTRY") {
                                    return res.status(400).json({
                                        message:
                                            "Email already registered."
                                    });
                                }

                                return res.status(500).json({
                                    message: err.message
                                });
                            }

                            res.json({
                                message:
                                    "User updated successfully!"
                            });

                        }
                    );

                }
            );

        }
    );

});


// =====================================================
// ADMIN - DELETE USER
// =====================================================

app.delete("/api/admin/users/:targetUserId", (req, res) => {

    const targetUserId = Number(req.params.targetUserId);

    const { admin_user_id } = req.body;

    if (!admin_user_id) {
        return res.status(400).json({
            message: "Admin user ID is required."
        });
    }

    // Check admin
    db.query(
        "SELECT role FROM users WHERE user_id = ?",
        [admin_user_id],
        (err, adminResult) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (adminResult.length === 0) {
                return res.status(403).json({
                    message: "Admin user not found."
                });
            }

            if (adminResult[0].role !== "ADMIN") {
                return res.status(403).json({
                    message: "Access denied. Admin only."
                });
            }

            // Prevent admin from deleting themselves
            if (Number(admin_user_id) === targetUserId) {
                return res.status(400).json({
                    message:
                        "You cannot delete your own admin account."
                });
            }

            // Check target user
            db.query(
                "SELECT user_id FROM users WHERE user_id = ?",
                [targetUserId],
                (err, users) => {

                    if (err) {
                        return res.status(500).json({
                            message: err.message
                        });
                    }

                    if (users.length === 0) {
                        return res.status(404).json({
                            message: "User not found."
                        });
                    }

                    // Delete user
                    db.query(
                        "DELETE FROM users WHERE user_id = ?",
                        [targetUserId],
                        (err) => {

                            if (err) {

                                // User may have reservations or transactions
                                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                                    return res.status(400).json({
                                        message:
                                            "This user cannot be deleted because they have existing reservations or transactions."
                                    });
                                }

                                return res.status(500).json({
                                    message: err.message
                                });
                            }

                            res.json({
                                message:
                                    "User deleted successfully!"
                            });

                        }
                    );

                }
            );

        }
    );

});
// =====================================================
// ADMIN - VIEW ALL TRANSACTIONS
// =====================================================

app.get("/api/admin/transactions/:userId", (req, res) => {

    const adminUserId =
        Number(req.params.userId);


    // Check admin user

    db.query(
        "SELECT role FROM users WHERE user_id = ?",
        [adminUserId],
        (err, adminResult) => {

            if (err) {

                console.log(
                    "Admin transaction check error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Database error."
                });

            }


            if (adminResult.length === 0) {

                return res.status(404).json({
                    message:
                        "Admin user not found."
                });

            }


            if (
                adminResult[0].role !== "ADMIN"
            ) {

                return res.status(403).json({
                    message:
                        "Access denied. Admin only."
                });

            }


            // ==========================================
            // GET ALL TRANSACTIONS
            // ==========================================

            const sql = `

                SELECT

                    t.transaction_id,

                    t.user_id,

                    u.name AS user_name,

                    u.email AS user_email,

                    t.book_id,

                    b.title AS book_title,

                    b.author,

                    t.issue_date,

                    t.return_date,

                    t.status

                FROM transactions t

                LEFT JOIN users u
                    ON t.user_id = u.user_id

                LEFT JOIN books b
                    ON t.book_id = b.book_id

                ORDER BY
                    t.transaction_id DESC

            `;


            db.query(
                sql,
                (err, transactions) => {

                    if (err) {

                        console.log(
                            "Transaction loading error:",
                            err
                        );

                        return res.status(500).json({
                            message:
                                "Unable to load transactions."
                        });

                    }


                    res.json(transactions);

                }
            );

        }
    );

});
app.listen(PORT, () => {

    console.log(
        `Server running at http://localhost:${PORT}`
    );

});
