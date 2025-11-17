// Phone number input validation and digit limiting
document.addEventListener('DOMContentLoaded', function() {
    const phoneInput = document.getElementById('phoneLocal')
    
    if (phoneInput) {
        // Limit input to digits only and max 15 characters
        phoneInput.addEventListener('input', function(e) {
            // Remove all non-digit characters
            let value = this.value.replace(/\D/g, '')
            
            // Limit to 15 digits
            if (value.length > 15) {
                value = value.substring(0, 15)
            }
            
            // Update the input value
            this.value = value
        })
        
        // Prevent paste of non-numeric characters
        phoneInput.addEventListener('paste', function(e) {
            e.preventDefault()
            const paste = (e.clipboardData || window.clipboardData).getData('text')
            const digitsOnly = paste.replace(/\D/g, '').substring(0, 15)
            this.value = digitsOnly
        })
        
        // Validate on blur
        phoneInput.addEventListener('blur', function() {
            const value = this.value.replace(/\D/g, '')
            if (value.length < 6) {
                const errorElement = document.getElementById('phoneError')
                if (errorElement) {
                    errorElement.textContent = 'Phone number must be at least 6 digits'
                }
                this.classList.add('error')
            } else if (value.length > 15) {
                const errorElement = document.getElementById('phoneError')
                if (errorElement) {
                    errorElement.textContent = 'Phone number cannot exceed 15 digits'
                }
                this.classList.add('error')
            } else {
                const errorElement = document.getElementById('phoneError')
                if (errorElement) {
                    errorElement.textContent = ''
                }
                this.classList.remove('error')
            }
        })
    }
})

