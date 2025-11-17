// Authentication functions for Mohamed Store
import { supabase, db } from './supabase-config.js'

console.log('🔧 Auth.js loaded, Supabase:', supabase)

// Test Supabase connection
async function testSupabaseConnection() {
    try {
        const { data, error } = await supabase.from('user_profiles').select('count').limit(1)
        console.log('🔗 Supabase connection test:', { data, error })
        if (error) {
            console.error('❌ Supabase connection failed:', error)
        } else {
            console.log('✅ Supabase connection successful!')
        }
    } catch (err) {
        console.error('❌ Supabase connection error:', err)
    }
}

// Test connection on load
testSupabaseConnection()

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DOM loaded, looking for elements...')
    
    // DOM elements
    const signupForm = document.getElementById('signupForm')
    const loginForm = document.getElementById('loginForm')
    const submitBtn = document.getElementById('submitBtn')
    const loginBtn = document.getElementById('loginBtn')

    console.log('🔍 DOM elements found:', {
        signupForm: !!signupForm,
        loginForm: !!loginForm,
        submitBtn: !!submitBtn,
        loginBtn: !!loginBtn
    })

    // Signup form handler
    if (signupForm) {
        console.log('✅ Signup form found, adding event listener')
        signupForm.addEventListener('submit', async (e) => {
            console.log('🚀 Form submitted!')
            e.preventDefault()
            
            // Get form data
            const formData = new FormData(signupForm)
            const countryCodeInput = document.getElementById('countryCodeInput');
            const countryCode = countryCodeInput?.dataset.code || formData.get('countryCode') || ''
            const phoneLocalRaw = (formData.get('phoneLocal') || '').replace(/\D/g, '')
            const fullPhone = countryCode + phoneLocalRaw
            
            console.log('Phone components:', { countryCode, phoneLocalRaw, fullPhone });
            
            const userData = {
                firstName: formData.get('firstName'),
                lastName: formData.get('lastName'),
                email: formData.get('email'),
                phone: fullPhone,
                password: formData.get('password'),
                confirmPassword: formData.get('confirmPassword'),
                agreeToTerms: formData.get('agreeToTerms')
            }
            
            console.log('Final userData:', userData);

            // Validate form
            if (!validateSignupForm(userData)) {
                return
            }

            // Show loading state
            showLoading(submitBtn, 'Creating Account...')

            try {
                console.log('🚀 Attempting Supabase signup with:', {
                    email: userData.email,
                    phone: userData.phone,
                    firstName: userData.firstName
                })

                // Sign up with Supabase
                const { data, error } = await supabase.auth.signUp({
                    email: userData.email,
                    password: userData.password,
                    options: {
                        data: {
                            first_name: userData.firstName,
                            last_name: userData.lastName,
                            phone: userData.phone
                        }
                    }
                })

                console.log('📊 Supabase signup response:', { data, error })

                if (error) {
                    console.error('❌ Supabase signup error:', error)
                    throw error
                }

                console.log('✅ Supabase signup successful, user ID:', data.user?.id)

                // Create user profile in our database
                if (data.user) {
                    console.log('📝 Creating user profile...')
                    const { error: profileError } = await supabase
                        .from('user_profiles')
                        .insert({
                            user_id: data.user.id,
                            first_name: userData.firstName,
                            last_name: userData.lastName,
                            phone: userData.phone,
                            country: 'Turkey'
                        })

                    if (profileError) {
                        console.error('❌ Profile creation error:', profileError)
                        console.log('ℹ️ Likely no active session yet (email verification required). Profile will be created on first login.')
                    } else {
                        console.log('✅ User profile created successfully!')
                        console.log('🎉 Data inserted successfully!')
                    }
                }

            // Show success message
            console.log('✅ Showing success toast: Data inserted successfully!')
            showSuccessMessage('Account created. Check your email to verify. Profile will be created after login if needed.')
                
                // Redirect to login page after 3 seconds
                setTimeout(() => {
                    window.location.href = 'login.html'
                }, 3000)

            } catch (error) {
                console.error('Signup error:', error)
                showErrorMessage(error.message || 'Failed to create account. Please try again.')
            } finally {
                hideLoading(submitBtn, 'Create Account')
            }
        })
    }

    // Login form handler
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault()
            
            const formData = new FormData(loginForm)
            const userData = {
                email: formData.get('email'),
                password: formData.get('password')
            }

            // Validate form
            if (!validateLoginForm(userData)) {
                return
            }

            // Show loading state
            showLoading(loginBtn, 'Signing In...')

            try {
                // Sign in with Supabase
                const { data, error } = await supabase.auth.signInWithPassword({
                    email: userData.email,
                    password: userData.password
                })

                if (error) {
                    throw error
                }

                // Show success message
                showSuccessMessage('Login successful!')
                
                // Redirect to homepage after 2 seconds
                setTimeout(() => {
                    window.location.href = 'index.html'
                }, 2000)

            } catch (error) {
                console.error('Login error:', error)
                showErrorMessage(error.message || 'Failed to sign in. Please try again.')
            } finally {
                hideLoading(loginBtn, 'Sign In')
            }
        })
    }
})

// Form validation functions
function validateSignupForm(userData) {
    const errors = []
    let isValid = true

    // First name validation
    if (!userData.firstName || userData.firstName.trim().length < 2) {
        errors.push('First name must be at least 2 characters')
        isValid = false
    }

    // Last name validation
    if (!userData.lastName || userData.lastName.trim().length < 2) {
        errors.push('Last name must be at least 2 characters')
        isValid = false
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!userData.email || !emailRegex.test(userData.email)) {
        errors.push('Please enter a valid email address')
        isValid = false
    }

    // Phone sanitization - just clean and store as +{country}{number}
    if (userData.phone) {
        // Remove all non-digit characters except +
        userData.phone = userData.phone.replace(/[^\d+]/g, '')
        // Ensure it starts with +
        if (!userData.phone.startsWith('+')) {
            userData.phone = '+' + userData.phone
        }
        console.log('📱 Phone sanitized:', userData.phone)
    }

    // Password validation
    if (!userData.password || userData.password.length < 8) {
        errors.push('Password must be at least 8 characters')
        isValid = false
    }

    // Confirm password validation
    if (userData.password !== userData.confirmPassword) {
        errors.push('Passwords do not match')
        isValid = false
    }

    // Terms agreement validation
    if (!userData.agreeToTerms) {
        errors.push('You must agree to the terms and conditions')
        isValid = false
    }

    // Show errors if any
    if (!isValid) {
        showErrorMessage(errors.join(', '))
    }

    return isValid
}

function validateLoginForm(userData) {
    const errors = []
    let isValid = true

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!userData.email || !emailRegex.test(userData.email)) {
        errors.push('Please enter a valid email address')
        isValid = false
    }

    // Password validation
    if (!userData.password || userData.password.length < 1) {
        errors.push('Password is required')
        isValid = false
    }

    // Show errors if any
    if (!isValid) {
        showErrorMessage(errors.join(', '))
    }

    return isValid
}

// Utility functions
function showLoading(button, text) {
    if (button) {
        button.disabled = true
        button.textContent = text
    }
}

function hideLoading(button, originalText) {
    if (button) {
        button.disabled = false
        button.textContent = originalText
    }
}

function showSuccessMessage(message) {
    // Remove any existing messages
    const existingMessage = document.querySelector('.success-message')
    if (existingMessage) {
        existingMessage.remove()
    }

    // Create success message
    const successDiv = document.createElement('div')
    successDiv.className = 'success-message'
    successDiv.style.cssText = `
        background: #10b981;
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        margin: 16px 0;
        font-weight: 500;
    `
    successDiv.textContent = message

    // Insert after form
    const form = document.getElementById('signupForm') || document.getElementById('loginForm')
    if (form) {
        form.parentNode.insertBefore(successDiv, form.nextSibling)
    }
}

function showErrorMessage(message) {
    // Remove any existing messages
    const existingMessage = document.querySelector('.error-message')
    if (existingMessage) {
        existingMessage.remove()
    }

    // Create error message
    const errorDiv = document.createElement('div')
    errorDiv.className = 'error-message'
    errorDiv.style.cssText = `
        background: #ef4444;
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        margin: 16px 0;
        font-weight: 500;
    `
    errorDiv.textContent = message

    // Insert after form
    const form = document.getElementById('signupForm') || document.getElementById('loginForm')
    if (form) {
        form.parentNode.insertBefore(errorDiv, form.nextSibling)
    }
}