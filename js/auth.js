// Auth functions using LocalStorage

const auth = {
    // Get all users from localStorage
    getUsers: () => {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    },

    // Save users to localStorage
    saveUsers: (users) => {
        localStorage.setItem('users', JSON.stringify(users));
    },

    // Signup function
    signup: (fullName, email, password) => {
        const users = auth.getUsers();

        // Check if user already exists
        if (users.find(u => u.email === email)) {
            return { success: false, message: 'Email already exists' };
        }

        const newUser = { name: fullName, email, password };
        users.push(newUser);
        auth.saveUsers(users);
        return { success: true };
    },

    // Login function
    login: (email, password) => {
        const users = auth.getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            localStorage.setItem('loggedInUser', email);
            localStorage.setItem('userName', user.name);
            return { success: true };
        }
        return { success: false, message: 'Invalid email or password' };
    },

    // Logout function
    logout: () => {
        localStorage.removeItem('loggedInUser');
        localStorage.removeItem('userName');
        window.location.href = 'login.html';
    },

    // Check if user is logged in
    isLoggedIn: () => {
        return localStorage.getItem('loggedInUser') !== null;
    },

    // Get current logged in user details
    getCurrentUser: () => {
        return {
            email: localStorage.getItem('loggedInUser'),
            name: localStorage.getItem('userName')
        };
    }
};

// Protect Home Page
function checkAuth() {
    const currentPage = window.location.pathname.split('/').pop();
    const isHome = currentPage === 'home.html' || currentPage === '';
    const isAuthPage = currentPage === 'login.html' || currentPage === 'signup.html';

    if (isHome && !auth.isLoggedIn()) {
        window.location.href = 'login.html';
    }

    if (isAuthPage && auth.isLoggedIn()) {
        window.location.href = 'home.html';
    }
}

// Run auth check on every page load
document.addEventListener('DOMContentLoaded', checkAuth);
