
// =====================================================
// STORE ALL BOOKS
// =====================================================

let allBooks = [];


// =====================================================
// LOAD ALL BOOKS
// =====================================================

async function loadBooks() {

    const container = document.getElementById("bookContainer");

    if (!container) {
        return;
    }

    try {

        const response = await fetch("/api/books");

        if (!response.ok) {
            throw new Error("Unable to load books");
        }

        const books = await response.json();

        allBooks = books;

        displayBooks(allBooks);

    } catch (error) {

        console.log("Book loading error:", error);

        container.innerHTML = "<p>Unable to load books.</p>";

    }

}


// =====================================================
// DISPLAY BOOKS
// =====================================================

function displayBooks(books) {

    const container = document.getElementById("bookContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (books.length === 0) {

        container.innerHTML = "<p>No books found.</p>";

        return;
    }

    books.forEach(book => {

        const card = document.createElement("div");

        card.className = "book-card";

        const availability =
            Number(book.available_quantity) > 0
                ? `Available: ${book.available_quantity}`
                : "Currently Unavailable";

        card.innerHTML = `

            <h3>${book.title}</h3>

            <p>
                <strong>Author:</strong>
                ${book.author}
            </p>

            <p>
                <strong>Category:</strong>
                ${book.category}
            </p>

            <p>
                <strong>Total Copies:</strong>
                ${book.quantity}
            </p>

            <p>
                <strong>${availability}</strong>
            </p>

            <button
                class="reserve-btn"
                ${Number(book.available_quantity) === 0 ? "disabled" : ""}
                onclick="reserveBook(${book.book_id})"
            >
                Reserve Book
            </button>

            <button
                class="issue-btn"
                ${Number(book.available_quantity) === 0 ? "disabled" : ""}
                onclick="issueBook(${book.book_id})"
            >
                Issue Book
            </button>

            <button
                class="return-btn"
                onclick="returnBook(${book.book_id})"
            >
                Return Book
            </button>

        `;

        container.appendChild(card);

    });

}


// =====================================================
// LIVE BOOK SEARCH
// =====================================================

const searchInput = document.getElementById("searchInput");

if (searchInput) {

    searchInput.addEventListener("input", function () {

        const searchText = searchInput.value.toLowerCase();

        const filteredBooks = allBooks.filter(book =>

            String(book.title || "")
                .toLowerCase()
                .includes(searchText)

            ||

            String(book.author || "")
                .toLowerCase()
                .includes(searchText)

            ||

            String(book.category || "")
                .toLowerCase()
                .includes(searchText)

        );

        displayBooks(filteredBooks);

    });

}


// =====================================================
// RESERVE A BOOK
// =====================================================

async function reserveBook(bookId) {

    const userId = localStorage.getItem("userId");

    if (!userId) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;
    }

    if (localStorage.getItem("userRole") !== "USER") {

        alert("Only users can reserve books.");

        return;
    }

    try {

        const response = await fetch("/api/reservations", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                user_id: Number(userId),

                book_id: Number(bookId)

            })

        });

        const result = await response.json();

        alert(result.message);

        if (response.ok) {

            await loadBooks();

            await loadReservations();

        }

    } catch (error) {

        console.log("Reservation error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// ISSUE A BOOK
// =====================================================

async function issueBook(bookId) {

    const userId = localStorage.getItem("userId");

    if (!userId) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;
    }

    if (localStorage.getItem("userRole") !== "USER") {

        alert("Please login with a user account to issue books.");

        return;
    }

    try {

        const response = await fetch("/api/transactions/issue", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                user_id: Number(userId),

                book_id: Number(bookId)

            })

        });

        const result = await response.json();

        alert(result.message);

        if (response.ok) {

            await loadBooks();

            await loadReservations();

            await loadTransactions();

        }

    } catch (error) {

        console.log("Issue book error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// RETURN A BOOK
// =====================================================

async function returnBook(bookId) {

    const userId = localStorage.getItem("userId");

    if (!userId) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;
    }

    if (localStorage.getItem("userRole") !== "USER") {

        alert("Please login with a user account to return books.");

        return;
    }

    try {

        const response = await fetch("/api/transactions/return", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                user_id: Number(userId),

                book_id: Number(bookId)

            })

        });

        const result = await response.json();

        alert(result.message);

        if (response.ok) {

            await loadBooks();

            await loadReservations();

            await loadTransactions();

        }

    } catch (error) {

        console.log("Return book error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// REGISTER USER
// =====================================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name =
            document.getElementById("registerName").value.trim();

        const email =
            document.getElementById("registerEmail").value.trim();

        const password =
            document.getElementById("registerPassword").value;

        try {

            const response = await fetch("/api/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,

                    email: email,

                    password: password

                })

            });

            const result = await response.json();

            alert(result.message);

            if (response.ok) {

                registerForm.reset();

                window.location.href = "login.html";

            }

        } catch (error) {

            console.log("Registration error:", error);

            alert("Unable to connect to the server.");

        }

    });

}


// =====================================================
// LOGIN - USER OR ADMIN
// =====================================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const roleElement = document.getElementById("loginRole");

        const emailElement = document.getElementById("loginEmail");

        const passwordElement = document.getElementById("loginPassword");

        const loginMessage = document.getElementById("loginMessage");

        const selectedRole = roleElement
            ? roleElement.value.toUpperCase()
            : "USER";

        const email = emailElement.value.trim();

        const password = passwordElement.value;

        if (loginMessage) {
            loginMessage.textContent = "";
        }

        try {

            const response = await fetch("/api/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    email: email,

                    password: password

                })

            });

            const result = await response.json();

            // Check the login response

            if (!response.ok) {

                if (loginMessage) {

                    loginMessage.textContent =
                        result.message || "Login failed.";

                    loginMessage.style.color = "red";

                } else {

                    alert(result.message || "Login failed.");

                }

                return;
            }

            // Check whether the server returned a user

            if (!result.user || !result.user.user_id || !result.user.role) {

                if (loginMessage) {

                    loginMessage.textContent =
                        "Invalid login response from the server.";

                    loginMessage.style.color = "red";

                } else {

                    alert("Invalid login response from the server.");

                }

                return;
            }

            // Get the actual role from the database response

            const actualRole =
                String(result.user.role).toUpperCase();

            // Do not allow the wrong account type

            if (selectedRole !== actualRole) {

                if (loginMessage) {

                    loginMessage.textContent =
                        "Wrong account type. Please select " +
                        actualRole + " and try again.";

                    loginMessage.style.color = "red";

                } else {

                    alert(
                        "Wrong account type. Please select " +
                        actualRole + " and try again."
                    );

                }

                return;
            }

            // Save the verified login information

            localStorage.setItem(
                "userId",
                result.user.user_id
            );

            localStorage.setItem(
                "userName",
                result.user.name
            );

            localStorage.setItem(
                "userRole",
                actualRole
            );

            if (loginMessage) {

                loginMessage.textContent =
                    "Login successful! Redirecting...";

                loginMessage.style.color = "green";

            }

            // Redirect based on the actual account role

            if (actualRole === "ADMIN") {

                window.location.href = "admin.html";

            } else if (actualRole === "USER") {

                window.location.href = "books.html";

            } else {

                localStorage.removeItem("userId");

                localStorage.removeItem("userName");

                localStorage.removeItem("userRole");

                alert("This account has an unsupported role.");

            }

        } catch (error) {

            console.log("Login error:", error);

            if (loginMessage) {

                loginMessage.textContent =
                    "Unable to connect to the server.";

                loginMessage.style.color = "red";

            } else {

                alert("Unable to connect to the server.");

            }

        }

    });

}


// =====================================================
// LOAD USER RESERVATIONS
// =====================================================

async function loadReservations() {

    const container =
        document.getElementById("reservationContainer");

    const userId = localStorage.getItem("userId");

    if (!container) {
        return;
    }

    if (!userId) {

        container.innerHTML =
            "<p>Please login to view your reservations.</p>";

        return;
    }

    if (localStorage.getItem("userRole") !== "USER") {

        container.innerHTML =
            "<p>Login with a user account to view your reservations.</p>";

        return;
    }

    try {

        const response =
            await fetch(`/api/reservations/${userId}`);

        if (!response.ok) {
            throw new Error("Unable to load reservations");
        }

        const reservations = await response.json();

        if (reservations.length === 0) {

            container.innerHTML =
                "<p>You have no reservations yet.</p>";

            return;
        }

        container.innerHTML = "";

        reservations.forEach(reservation => {

            const card = document.createElement("div");

            card.className = "book-card";

            card.innerHTML = `

                <h3>${reservation.title}</h3>

                <p>
                    <strong>Author:</strong>
                    ${reservation.author}
                </p>

                <p>
                    <strong>Category:</strong>
                    ${reservation.category}
                </p>

                <p>
                    <strong>Reservation Date:</strong>
                    ${reservation.reservation_date}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${reservation.status}
                </p>

            `;

            container.appendChild(card);

        });

    } catch (error) {

        console.log("Reservation loading error:", error);

        container.innerHTML =
            "<p>Unable to load reservations.</p>";

    }

}


// =====================================================
// LOAD USER TRANSACTION HISTORY
// =====================================================

async function loadTransactions() {

    const container =
        document.getElementById("transactionContainer");

    const userId = localStorage.getItem("userId");

    if (!container) {
        return;
    }

    if (!userId) {

        container.innerHTML =
            "<p>Please login to view your transactions.</p>";

        return;
    }

    if (localStorage.getItem("userRole") !== "USER") {

        container.innerHTML =
            "<p>Login with a user account to view your transactions.</p>";

        return;
    }

    try {

        const response =
            await fetch(`/api/transactions/${userId}`);

        if (!response.ok) {
            throw new Error("Unable to load transactions");
        }

        const transactions = await response.json();

        if (transactions.length === 0) {

            container.innerHTML =
                "<p>You have no transaction history yet.</p>";

            return;
        }

        container.innerHTML = "";

        transactions.forEach(transaction => {

            const card = document.createElement("div");

            card.className = "book-card";

            card.innerHTML = `

                <h3>${transaction.title}</h3>

                <p>
                    <strong>Author:</strong>
                    ${transaction.author || "Unknown"}
                </p>

                <p>
                    <strong>Issue Date:</strong>
                    ${transaction.issue_date || "—"}
                </p>

                <p>
                    <strong>Return Date:</strong>
                    ${transaction.return_date || "Not returned"}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${transaction.status}
                </p>

            `;

            container.appendChild(card);

        });

    } catch (error) {

        console.log("Transaction history error:", error);

        container.innerHTML =
            "<p>Unable to load transaction history.</p>";

    }

}


// =====================================================
// SHOW ADMIN DASHBOARD
// =====================================================

function showAdminDashboard() {

    const adminDashboard =
        document.getElementById("adminDashboard");

    const userRole = localStorage.getItem("userRole");

    if (!adminDashboard) {
        return;
    }

    if (userRole === "ADMIN") {

        adminDashboard.style.display = "block";

    } else {

        adminDashboard.style.display = "none";

    }

}


// =====================================================
// ADD NEW BOOK - ADMIN
// =====================================================

const addBookForm = document.getElementById("addBookForm");

if (addBookForm) {

    addBookForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const userId = localStorage.getItem("userId");

        const userRole = localStorage.getItem("userRole");

        const title =
            document.getElementById("bookTitle").value.trim();

        const author =
            document.getElementById("bookAuthor").value.trim();

        const category =
            document.getElementById("bookCategory").value.trim();

        const quantity =
            document.getElementById("bookQuantity").value;

        const message =
            document.getElementById("addBookMessage");

        if (!userId || userRole !== "ADMIN") {

            if (message) {
                message.textContent = "Please login as admin first.";
            }

            return;
        }

        if (
            !title ||
            !author ||
            !category ||
            quantity === "" ||
            Number(quantity) <= 0
        ) {

            if (message) {
                message.textContent = "Please enter valid book details.";
            }

            return;
        }

        try {

            const response = await fetch("/api/admin/books", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    user_id: Number(userId),

                    title: title,

                    author: author,

                    category: category,

                    quantity: Number(quantity)

                })

            });

            const result = await response.json();

            if (message) {
                message.textContent = result.message;
            } else {
                alert(result.message);
            }

            if (response.ok) {

                addBookForm.reset();

                await loadBooks();

                await showAdminBooks();

            }

        } catch (error) {

            console.log("Add book error:", error);

            if (message) {
                message.textContent = "Unable to connect to the server.";
            } else {
                alert("Unable to connect to the server.");
            }

        }

    });

}


// =====================================================
// ADMIN - SHOW BOOKS
// =====================================================

async function showAdminBooks() {

    const section =
        document.getElementById("adminBooksSection");

    const container =
        document.getElementById("adminBooksContainer");

    const userId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!userId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    if (!section || !container) {

        alert("Admin Books section was not found.");

        return;
    }

    section.style.display = "block";

    container.innerHTML = "<p>Loading books...</p>";

    try {

        const response = await fetch("/api/books");

        if (!response.ok) {
            throw new Error("Unable to load books");
        }

        const books = await response.json();

        allBooks = books;

        container.innerHTML = "";

        if (books.length === 0) {

            container.innerHTML = "<p>No books available.</p>";

            return;
        }

        books.forEach(book => {

            const card = document.createElement("div");

            card.className = "book-card";

            card.innerHTML = `

                <h3>${book.title}</h3>

                <p>
                    <strong>Author:</strong>
                    ${book.author}
                </p>

                <p>
                    <strong>Category:</strong>
                    ${book.category}
                </p>

                <p>
                    <strong>Total Copies:</strong>
                    ${book.quantity}
                </p>

                <p>
                    <strong>Available Copies:</strong>
                    ${book.available_quantity}
                </p>

                <button
                    class="reserve-btn"
                    onclick="editBook(${book.book_id})"
                >
                    ✏️ Edit Book
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteBook(${book.book_id})"
                >
                    🗑️ Delete Book
                </button>

            `;

            container.appendChild(card);

        });

    } catch (error) {

        console.log("Admin books error:", error);

        container.innerHTML =
            "<p>Unable to load admin books.</p>";

    }

}


// =====================================================
// ADMIN - EDIT BOOK
// =====================================================

async function editBook(bookId) {

    const userId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!userId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    const book = allBooks.find(
        book => Number(book.book_id) === Number(bookId)
    );

    if (!book) {

        alert("Book details not found.");

        return;
    }

    const title = prompt("Enter book title:", book.title);

    if (title === null) {
        return;
    }

    const author = prompt("Enter author:", book.author);

    if (author === null) {
        return;
    }

    const category = prompt("Enter category:", book.category);

    if (category === null) {
        return;
    }

    const quantity = prompt("Enter total quantity:", book.quantity);

    if (quantity === null) {
        return;
    }

    if (
        !title.trim() ||
        !author.trim() ||
        !category.trim() ||
        quantity.trim() === "" ||
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) <= 0
    ) {

        alert("Please enter valid book details and a positive quantity.");

        return;
    }

    try {

        const response = await fetch(
            `/api/admin/books/${bookId}`,
            {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    user_id: Number(userId),

                    title: title.trim(),

                    author: author.trim(),

                    category: category.trim(),

                    quantity: Number(quantity)

                })

            }
        );

        const result = await response.json();

        if (!response.ok) {

            alert(result.message);

            return;
        }

        alert(result.message);

        await loadBooks();

        await showAdminBooks();

    } catch (error) {

        console.log("Edit book error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// ADMIN - DELETE BOOK
// =====================================================

async function deleteBook(bookId) {

    const userId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!userId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    const book = allBooks.find(
        book => Number(book.book_id) === Number(bookId)
    );

    const bookTitle = book ? book.title : "this book";

    const confirmDelete = confirm(
        `Are you sure you want to delete "${bookTitle}"?`
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(
            `/api/admin/books/${bookId}`,
            {

                method: "DELETE",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    user_id: Number(userId)
                })

            }
        );

        const result = await response.json();

        alert(result.message);

        if (response.ok) {

            await loadBooks();

            await showAdminBooks();

        }

    } catch (error) {

        console.log("Delete book error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// UPDATE USER DISPLAY
// =====================================================

function updateUserDisplay() {

    const userWelcome =
        document.getElementById("userWelcome");

    const loginLink =
        document.getElementById("loginLink");

    const registerLink =
        document.getElementById("registerLink");

    const logoutBtn =
        document.getElementById("logoutBtn");

    const userName = localStorage.getItem("userName");

    if (userWelcome) {

        if (userName) {

            userWelcome.textContent = "Welcome, " + userName + " 👋";

            userWelcome.style.display = "inline";

        } else {

            userWelcome.style.display = "none";

        }

    }

    if (loginLink) {
        loginLink.style.display = userName ? "none" : "inline";
    }

    if (registerLink) {
        registerLink.style.display = userName ? "none" : "inline";
    }

    if (logoutBtn) {
        logoutBtn.style.display = userName ? "inline-block" : "none";
    }

}


// =====================================================
// LOGOUT
// =====================================================

function logout() {

    localStorage.removeItem("userId");

    localStorage.removeItem("userName");

    localStorage.removeItem("userRole");

    updateUserDisplay();

    const reservationContainer =
        document.getElementById("reservationContainer");

    const transactionContainer =
        document.getElementById("transactionContainer");

    const adminDashboard =
        document.getElementById("adminDashboard");

    if (reservationContainer) {

        reservationContainer.innerHTML =
            "<p>Please login to view your reservations.</p>";

    }

    if (transactionContainer) {

        transactionContainer.innerHTML =
            "<p>Please login to view your transactions.</p>";

    }

    if (adminDashboard) {

        adminDashboard.style.display = "none";

    }

    alert("Logged out successfully!");

    window.location.href = "index.html";

}


// =====================================================
// ADMIN - USER MANAGEMENT
// =====================================================

async function showUsers() {

    const userId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!userId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    const section =
        document.getElementById("userManagementSection");

    const container =
        document.getElementById("usersContainer");

    if (!section || !container) {

        alert("User Management section was not found.");

        return;
    }

    section.style.display = "block";

    container.innerHTML = "<p>Loading users...</p>";

    try {

        const response =
            await fetch(`/api/admin/users/${userId}`);

        const users = await response.json();

        if (!response.ok) {

            alert(users.message);

            container.innerHTML = "";

            return;
        }

        if (users.length === 0) {

            container.innerHTML = "<p>No registered users found.</p>";

            return;
        }

        container.innerHTML = "";

        const addButton = document.createElement("button");

        addButton.textContent = "➕ Add New User";

        addButton.className = "reserve-btn";

        addButton.style.marginBottom = "20px";

        addButton.onclick = function () {
            addUser();
        };

        container.appendChild(addButton);

        const table = document.createElement("table");

        table.style.width = "100%";

        table.style.borderCollapse = "collapse";

        table.innerHTML = `

            <thead>
                <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Action</th>
                </tr>
            </thead>

            <tbody id="usersTableBody"></tbody>

        `;

        container.appendChild(table);

        const tableBody =
            table.querySelector("#usersTableBody");

        users.forEach(user => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = user.user_id;

            const nameCell = document.createElement("td");
            nameCell.textContent = user.name;

            const emailCell = document.createElement("td");
            emailCell.textContent = user.email;

            const roleCell = document.createElement("td");
            roleCell.textContent = user.role;

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");

            editButton.className = "reserve-btn";
            editButton.textContent = "✏️ Edit";

            editButton.onclick = function () {
                editUser(user.user_id);
            };

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";
            deleteButton.textContent = "🗑️ Delete";

            deleteButton.style.marginLeft = "5px";

            deleteButton.onclick = function () {
                deleteUser(user.user_id, user.name);
            };

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(idCell);
            row.appendChild(nameCell);
            row.appendChild(emailCell);
            row.appendChild(roleCell);
            row.appendChild(actionCell);

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.log("User management error:", error);

        container.innerHTML = "<p>Unable to load users.</p>";

    }

}


// =====================================================
// ADMIN - ADD USER
// =====================================================

async function addUser() {

    const adminUserId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!adminUserId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    const name = prompt("Enter user name:");

    if (name === null) {
        return;
    }

    const email = prompt("Enter user email:");

    if (email === null) {
        return;
    }

    const password = prompt("Enter user password:");

    if (password === null) {
        return;
    }

    const role = prompt("Enter role: USER or ADMIN", "USER");

    if (role === null) {
        return;
    }

    const finalName = name.trim();

    const finalEmail = email.trim();

    const finalPassword = password.trim();

    const finalRole = role.trim().toUpperCase();

    if (!finalName || !finalEmail || !finalPassword) {

        alert("Name, email and password are required.");

        return;
    }

    if (finalRole !== "USER" && finalRole !== "ADMIN") {

        alert("Role must be USER or ADMIN.");

        return;
    }

    try {

        const response = await fetch("/api/admin/users", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                admin_user_id: Number(adminUserId),

                name: finalName,

                email: finalEmail,

                password: finalPassword,

                role: finalRole

            })

        });

        const result = await response.json();

        alert(result.message);

        if (response.ok) {
            await showUsers();
        }

    } catch (error) {

        console.log("Add user error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// ADMIN - EDIT USER
// =====================================================

async function editUser(targetUserId) {

    const adminUserId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!adminUserId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    try {

        const response =
            await fetch(`/api/admin/users/${adminUserId}`);

        const users = await response.json();

        if (!response.ok) {

            alert(users.message);

            return;
        }

        const user = users.find(
            item => Number(item.user_id) === Number(targetUserId)
        );

        if (!user) {

            alert("User not found.");

            return;
        }

        const name = prompt("Enter user name:", user.name);

        if (name === null) {
            return;
        }

        const email = prompt("Enter user email:", user.email);

        if (email === null) {
            return;
        }

        const role = prompt("Enter role: USER or ADMIN", user.role);

        if (role === null) {
            return;
        }

        const password = prompt(
            "Enter new password.\nLeave empty to keep the current password."
        );

        if (password === null) {
            return;
        }

        const finalName = name.trim();

        const finalEmail = email.trim();

        const finalRole = role.trim().toUpperCase();

        if (!finalName || !finalEmail) {

            alert("Name and email are required.");

            return;
        }

        if (finalRole !== "USER" && finalRole !== "ADMIN") {

            alert("Role must be USER or ADMIN.");

            return;
        }

        const response2 = await fetch(
            `/api/admin/users/${targetUserId}`,
            {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    admin_user_id: Number(adminUserId),

                    name: finalName,

                    email: finalEmail,

                    password: password.trim(),

                    role: finalRole

                })

            }
        );

        const result = await response2.json();

        alert(result.message);

        if (response2.ok) {

            // If the admin edited their own account,
            // refresh the saved name and role.

            if (Number(targetUserId) === Number(adminUserId)) {

                localStorage.setItem("userName", finalName);

                localStorage.setItem("userRole", finalRole);

                if (finalRole !== "ADMIN") {

                    alert(
                        "Your role has changed. You will be logged out."
                    );

                    logout();

                    return;

                }

            }

            await showUsers();

        }

    } catch (error) {

        console.log("Edit user error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// ADMIN - DELETE USER
// =====================================================

async function deleteUser(targetUserId, userName) {

    const adminUserId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!adminUserId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    if (Number(targetUserId) === Number(adminUserId)) {

        alert("You cannot delete your own admin account.");

        return;
    }

    const confirmDelete = confirm(
        `Are you sure you want to delete user "${userName}"?`
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(
            `/api/admin/users/${targetUserId}`,
            {

                method: "DELETE",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    admin_user_id: Number(adminUserId)

                })

            }
        );

        const result = await response.json();

        alert(result.message);

        if (response.ok) {
            await showUsers();
        }

    } catch (error) {

        console.log("Delete user error:", error);

        alert("Unable to connect to the server.");

    }

}


// =====================================================
// ADMIN - SHOW ALL TRANSACTIONS
// =====================================================

async function showAdminTransactions() {

    const userId = localStorage.getItem("userId");

    const userRole = localStorage.getItem("userRole");

    if (!userId || userRole !== "ADMIN") {

        alert("Access denied. Admin only.");

        return;
    }

    const section =
        document.getElementById("adminTransactionSection");

    const container =
        document.getElementById("adminTransactionContainer");

    if (!section || !container) {

        alert("Admin Transaction section was not found.");

        return;
    }

    section.style.display = "block";

    container.innerHTML = "<p>Loading transactions...</p>";

    try {

        const response =
            await fetch(`/api/admin/transactions/${userId}`);

        const transactions = await response.json();

        if (!response.ok) {

            alert(transactions.message);

            container.innerHTML = "";

            return;
        }

        if (transactions.length === 0) {

            container.innerHTML = "<p>No transactions found.</p>";

            return;
        }

        container.innerHTML = "";

        const table = document.createElement("table");

        table.style.width = "100%";

        table.style.borderCollapse = "collapse";

        table.innerHTML = `

            <thead>
                <tr>
                    <th>Transaction ID</th>
                    <th>User</th>
                    <th>Email</th>
                    <th>Book</th>
                    <th>Issue Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                </tr>
            </thead>

            <tbody id="adminTransactionTableBody"></tbody>

        `;

        container.appendChild(table);

        const tableBody =
            table.querySelector("#adminTransactionTableBody");

        transactions.forEach(transaction => {

            const row = document.createElement("tr");

            const values = [
                transaction.transaction_id,
                transaction.user_name || "Unknown",
                transaction.user_email || "Unknown",
                transaction.book_title || "Unknown",
                transaction.issue_date || "—",
                transaction.return_date || "Not returned",
                transaction.status || "Unknown"
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.log("Admin transaction error:", error);

        container.innerHTML =
            "<p>Unable to load transactions.</p>";

    }

}


// =====================================================
// INITIALIZE THE CURRENT PAGE
// =====================================================

// =====================================================
// INITIALIZE THE CURRENT PAGE
// =====================================================

// Normal user pages
loadBooks();
loadReservations();
loadTransactions();

// Update the logged-in user's display
updateUserDisplay();

// Original admin dashboard
showAdminDashboard();

// Separate Admin Books page
if (document.getElementById("adminBooksSection")) {
    showAdminBooks();
}

// Separate Admin Users page
if (document.getElementById("userManagementSection")) {
    showUsers();
}

// Separate Admin Transactions page
if (document.getElementById("adminTransactionSection")) {
    showAdminTransactions();
}