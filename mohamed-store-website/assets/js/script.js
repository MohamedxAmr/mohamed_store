// Smooth scrolling and navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Update active navigation on scroll
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-link');
    
    function updateActiveNav() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === '#' + current) {
                item.classList.add('active');
            }
        });
    }

    // Throttled scroll event listener
    let ticking = false;
    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                updateActiveNav();
                ticking = false;
            });
            ticking = true;
        }
    }

    window.addEventListener('scroll', onScroll);
    
    // Initial call to set active nav on page load
    updateActiveNav();
});

// Form validation and interactivity (legacy - now handled by auth.js)
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on signup/login pages
    const form = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');
    
    // Skip old validation if new auth system is loaded
    if (typeof window.supabase !== 'undefined') {
        console.log('Supabase auth system detected, skipping old validation');
        return;
    }

    // Form validation rules
    const validationRules = {
        firstName: {
            required: true,
            minLength: 2,
            message: 'First name must be at least 2 characters'
        },
        lastName: {
            required: true,
            minLength: 2,
            message: 'Last name must be at least 2 characters'
        },
        email: {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Please enter a valid email address'
        },
        phone: {
            required: false
        },
        password: {
            required: true,
            minLength: 8,
            message: 'Password must be at least 8 characters'
        },
        confirmPassword: {
            required: true,
            match: 'password',
            message: 'Passwords do not match'
        },
        agreeToTerms: {
            required: true,
            message: 'You must agree to the terms and conditions'
        }
    };

    // Real-time validation
    function validateField(fieldName, value) {
        const rule = validationRules[fieldName];
        if (!rule) return true;

        // Required field check
        if (rule.required && (!value || value.trim() === '')) {
            return rule.message || `${fieldName} is required`;
        }

        // Min length check
        if (rule.minLength && value.length < rule.minLength) {
            return rule.message;
        }

        // Pattern check
        if (rule.pattern && !rule.pattern.test(value)) {
            return rule.message;
        }

        // Match check (for confirm password)
        if (rule.match) {
            const matchField = document.getElementById(rule.match);
            if (matchField && value !== matchField.value) {
                return rule.message;
            }
        }

        return true;
    }

    // Show error message
    function showError(fieldName, message) {
        const errorElement = document.getElementById(fieldName + 'Error');
        const inputElement = document.getElementById(fieldName);
        const formGroup = inputElement.closest('.form-group');

        if (errorElement) {
            errorElement.textContent = message;
        }

        if (inputElement) {
            inputElement.classList.add('error');
        }

        if (formGroup) {
            formGroup.classList.add('error');
            formGroup.classList.remove('success');
        }
    }

    // Clear error message
    function clearError(fieldName) {
        const errorElement = document.getElementById(fieldName + 'Error');
        const inputElement = document.getElementById(fieldName);
        const formGroup = inputElement.closest('.form-group');

        if (errorElement) {
            errorElement.textContent = '';
        }

        if (inputElement) {
            inputElement.classList.remove('error');
        }

        if (formGroup) {
            formGroup.classList.remove('error');
            formGroup.classList.add('success');
        }
    }

    // Add event listeners for real-time validation
    Object.keys(validationRules).forEach(fieldName => {
        const input = document.getElementById(fieldName);
        if (input) {
            input.addEventListener('blur', function() {
                const value = this.value.trim();
                const isValid = validateField(fieldName, value);
                
                if (isValid === true) {
                    clearError(fieldName);
                } else {
                    showError(fieldName, isValid);
                }
            });

            input.addEventListener('input', function() {
                // Clear error on input for better UX
                if (this.classList.contains('error')) {
                    const value = this.value.trim();
                    const isValid = validateField(fieldName, value);
                    if (isValid === true) {
                        clearError(fieldName);
                    }
                }
            });
        }
    });

    // Password strength indicator
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strength = calculatePasswordStrength(password);
            updatePasswordStrength(strength);
        });
    }

    function calculatePasswordStrength(password) {
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        return strength;
    }

    function updatePasswordStrength(strength) {
        // You can add a visual password strength indicator here
        console.log('Password strength:', strength);
    }

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate all fields
        let isFormValid = true;
        const formData = {};

        Object.keys(validationRules).forEach(fieldName => {
            const input = document.getElementById(fieldName);
            if (input) {
                const value = input.type === 'checkbox' ? input.checked : input.value.trim();
                const isValid = validateField(fieldName, value);
                
                if (isValid === true) {
                    clearError(fieldName);
                    formData[fieldName] = value;
                } else {
                    showError(fieldName, isValid);
                    isFormValid = false;
                }
            }
        });

        if (isFormValid) {
            // Show loading state
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            // Simulate API call
            setTimeout(() => {
                console.log('Form submitted with data:', formData);
                
                // Show success message
                showSuccessMessage();
                
                // Reset form after success
                setTimeout(() => {
                    form.reset();
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                }, 2000);
                
            }, 2000);
        }
    });

    function showSuccessMessage() {
        // Create success notification
        const notification = document.createElement('div');
        notification.className = 'success-notification';
        notification.innerHTML = `
            <div class="success-content">
                <div class="success-icon">✓</div>
                <div class="success-text">
                    <h3>Account Created Successfully!</h3>
                    <p>Welcome to Mohamed Store. You can now start shopping.</p>
                </div>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #48bb78, #38a169);
            color: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(72, 187, 120, 0.3);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Social login handlers
    document.querySelectorAll('.social-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const provider = this.classList.contains('google-btn') ? 'Google' : 'Facebook';
            console.log(`Login with ${provider}`);
            
            // Add loading state
            this.style.opacity = '0.7';
            this.style.pointerEvents = 'none';
            
            // Simulate social login
            setTimeout(() => {
                console.log(`${provider} login successful`);
                this.style.opacity = '1';
                this.style.pointerEvents = 'auto';
            }, 1000);
        });
    });
});

// Password toggle functionality
function togglePassword(fieldId) {
    const input = document.getElementById(fieldId);
    const button = input.nextElementSibling;
    const eyeIcon = button.querySelector('.eye-icon');
    
    if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.textContent = '🙈';
    } else {
        input.type = 'password';
        eyeIcon.textContent = '👁️';
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .success-notification {
        font-family: 'Inter', sans-serif;
    }
    
    .success-content {
        display: flex;
        align-items: center;
        gap: 15px;
    }
    
    .success-icon {
        width: 40px;
        height: 40px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        font-weight: bold;
    }
    
    .success-text h3 {
        margin: 0 0 5px 0;
        font-size: 16px;
        font-weight: 600;
    }
    
    .success-text p {
        margin: 0;
        font-size: 14px;
        opacity: 0.9;
    }
`;
document.head.appendChild(style);
