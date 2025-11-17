// Real-time form validation and sanitization
document.addEventListener('DOMContentLoaded', function() {
    // Email validation
    const emailInput = document.getElementById('email')
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            const value = this.value.trim().toLowerCase()
            const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
            
            if (value && !emailRegex.test(value)) {
                this.classList.add('error')
                const errorElement = document.getElementById('emailError')
                if (errorElement) {
                    errorElement.textContent = 'Please enter a valid email address'
                }
            } else {
                this.classList.remove('error')
                const errorElement = document.getElementById('emailError')
                if (errorElement) {
                    errorElement.textContent = ''
                }
            }
        })
        
        emailInput.addEventListener('blur', function() {
            // Auto-format email (lowercase, trim)
            this.value = this.value.trim().toLowerCase()
        })
    }
    
    // Name validation and sanitization
    const firstNameInput = document.getElementById('firstName')
    const lastNameInput = document.getElementById('lastName')
    
    function sanitizeNameInput(input) {
        input.addEventListener('input', function() {
            // Remove special characters except letters, spaces, hyphens, apostrophes
            this.value = this.value.replace(/[^a-zA-Z\s'-]/g, '')
            // Normalize whitespace
            this.value = this.value.replace(/\s+/g, ' ')
        })
        
        input.addEventListener('blur', function() {
            // Trim and capitalize first letter
            let value = this.value.trim()
            if (value) {
                value = value.split(' ').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                ).join(' ')
                this.value = value
            }
        })
    }
    
    if (firstNameInput) sanitizeNameInput(firstNameInput)
    if (lastNameInput) sanitizeNameInput(lastNameInput)
    
    // Password match validation
    const passwordInput = document.getElementById('password')
    const confirmPasswordInput = document.getElementById('confirmPassword')
    
    if (passwordInput && confirmPasswordInput) {
        function checkPasswordMatch() {
            if (confirmPasswordInput.value && passwordInput.value !== confirmPasswordInput.value) {
                confirmPasswordInput.classList.add('error')
                const errorElement = document.getElementById('confirmPasswordError')
                if (errorElement) {
                    errorElement.textContent = 'Passwords do not match'
                }
            } else {
                confirmPasswordInput.classList.remove('error')
                const errorElement = document.getElementById('confirmPasswordError')
                if (errorElement) {
                    errorElement.textContent = ''
                }
            }
        }
        
        passwordInput.addEventListener('input', checkPasswordMatch)
        confirmPasswordInput.addEventListener('input', checkPasswordMatch)
    }
})

