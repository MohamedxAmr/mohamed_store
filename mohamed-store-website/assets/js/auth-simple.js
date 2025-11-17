// Authentication functions for Mohamed Store - Simple version
console.log('🔧 Auth-simple.js loaded')

// Test Supabase connection
async function testSupabaseConnection() {
    try {
        const { data, error } = await window.supabaseClient.from('user_profiles').select('count').limit(1)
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

                // Check if user already exists in user_profiles
                console.log('🔍 Checking if user already exists...')
                const { data: existingUser, error: checkError } = await window.supabaseClient
                    .from('user_profiles')
                    .select('user_id, first_name, last_name, email')
                    .eq('email', userData.email)
                    .single()

                if (existingUser) {
                    console.log('❌ User already exists:', existingUser)
                    showErrorMessage('An account with this email already exists. Please use a different email or try logging in.')
                    return
                }

                if (checkError && checkError.code !== 'PGRST116') {
                    // PGRST116 = no rows returned (user doesn't exist) - this is expected
                    console.log('⚠️ Error checking existing user:', checkError)
                } else {
                    console.log('✅ No existing user found, proceeding with signup')
                }

                // Sign up with Supabase
                const { data, error } = await window.supabaseClient.auth.signUp({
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

                // Only create profile if signup was successful
                if (data.user) {
                    console.log('📝 Creating user profile...')
                    console.log('👤 User ID:', data.user.id)
                    console.log('📧 User email:', data.user.email)
                    console.log('🔐 User confirmed:', data.user.email_confirmed_at)
                    
                    const profileData = {
                        user_id: data.user.id,
                        first_name: userData.firstName,
                        last_name: userData.lastName,
                        phone: userData.phone,
                        country: 'Turkey',
                        email: userData.email
                    }
                    
                    console.log('📊 Profile data to insert:', profileData)
                    
                    const { data: insertData, error: profileError } = await window.supabaseClient
                        .from('user_profiles')
                        .insert(profileData)
                        .select()

                    console.log('📊 Profile insert response:', { insertData, profileError })

                    if (profileError) {
                        console.error('❌ Profile creation error:', profileError)
                        console.log('ℹ️ Error details:', {
                            message: profileError.message,
                            details: profileError.details,
                            hint: profileError.hint,
                            code: profileError.code
                        })
                        // Don't show error to user if profile creation fails - auth still succeeded
                        console.log('⚠️ Profile creation failed, but user account was created')
                    } else {
                        console.log('✅ User profile created successfully!')
                        console.log('🎉 Data inserted successfully!')
                        console.log('📊 Inserted data:', insertData)
                    }
                } else {
                    console.log('❌ No user data returned from signup')
                    throw new Error('No user data returned from signup')
                }

                // Show success message
                console.log('✅ Showing success toast: Data inserted successfully!')
                showSuccessMessage('Account created successfully! Check your email to verify your account.')
                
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
                const { data, error } = await window.supabaseClient.auth.signInWithPassword({
                    email: userData.email,
                    password: userData.password
                })

                if (error) {
                    throw error
                }

                console.log('✅ Login successful, user ID:', data.user?.id)

                // Check if user profile exists
                if (data.user) {
                    console.log('🔍 Checking user profile...')
                    const { data: userProfile, error: profileError } = await window.supabaseClient
                        .from('user_profiles')
                        .select('*')
                        .eq('user_id', data.user.id)
                        .single()

                    if (profileError && profileError.code !== 'PGRST116') {
                        console.log('⚠️ Error checking user profile:', profileError)
                    } else if (userProfile) {
                        console.log('✅ User profile found:', userProfile)
                    } else {
                        console.log('⚠️ No user profile found - user may need to complete signup')
                    }
                }

                showSuccessMessage('Login successful!')
                setTimeout(() => {
                    window.location.href = 'index.html' // Redirect to homepage
                }, 2000)

            } catch (error) {
                console.error('Login error:', error)
                showErrorMessage(error.message || 'Invalid credentials. Please try again.')
            } finally {
                hideLoading(loginBtn, 'Login')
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
