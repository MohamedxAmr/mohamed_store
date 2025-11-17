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
            
            // Get and sanitize phone number - limit to 15 digits max
            let phoneLocalRaw = (formData.get('phoneLocal') || '').replace(/\D/g, '')
            // Limit to 15 digits (max for phone numbers)
            if (phoneLocalRaw.length > 15) {
                phoneLocalRaw = phoneLocalRaw.substring(0, 15)
                // Update the input field to reflect the limit
                const phoneInput = document.getElementById('phoneLocal')
                if (phoneInput) {
                    phoneInput.value = phoneLocalRaw
                }
            }
            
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
                console.log('🚀 Attempting signup with:', {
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
                    hideLoading(submitBtn, 'Create Account')
                    return
                }

                if (checkError && checkError.code !== 'PGRST116') {
                    // PGRST116 = no rows returned (user doesn't exist) - this is expected
                    console.log('⚠️ Error checking existing user:', checkError)
                } else {
                    console.log('✅ No existing user found, proceeding with signup')
                }

                // Hash the password before storing
                console.log('🔐 Hashing password...')
                console.log('🔍 Password to hash:', userData.password ? '***PROVIDED***' : 'MISSING!')
                
                // Check if hashPassword function exists
                if (!window.hashPassword) {
                    console.error('❌ hashPassword function not found! Check if password-utils.js is loaded.')
                    throw new Error('Password hashing function not available. Please refresh the page.')
                }
                
                let hashedPassword
                try {
                    hashedPassword = await window.hashPassword(userData.password)
                    console.log('✅ Password hashed successfully')
                    console.log('🔍 Hashed password length:', hashedPassword ? hashedPassword.length : 0)
                    console.log('🔍 Hashed password preview:', hashedPassword ? hashedPassword.substring(0, 20) + '...' : 'NULL')
                } catch (hashError) {
                    console.error('❌ Error hashing password:', hashError)
                    throw new Error('Failed to hash password: ' + hashError.message)
                }
                
                if (!hashedPassword) {
                    console.error('❌ Hash function returned null/undefined!')
                    throw new Error('Password hashing failed. Please try again.')
                }

                // Generate a UUID for user_id (since we're not using Supabase auth)
                // Using a simple UUID v4 generator
                const userId = generateUUID()

                // Create user profile with hashed password
                    console.log('📝 Creating user profile...')
                    const profileData = {
                    user_id: userId,
                        first_name: userData.firstName,
                        last_name: userData.lastName,
                        phone: userData.phone,
                        country: 'Turkey',
                    email: userData.email,
                    password: hashedPassword
                }
                
                // Verify password is included
                if (!profileData.password) {
                    console.error('❌ Password is missing from profileData!')
                    throw new Error('Password not hashed. Cannot create account.')
                }
                
                console.log('📊 Profile data to insert:', { 
                    ...profileData, 
                    password: hashedPassword ? hashedPassword.substring(0, 20) + '... (HIDDEN)' : 'NULL - ERROR!'
                })
                
                // Log exactly what we're sending
                console.log('📊 Sending profile data to Supabase:')
                console.log('  - user_id:', profileData.user_id)
                console.log('  - email:', profileData.email)
                console.log('  - first_name:', profileData.first_name)
                console.log('  - password present:', !!profileData.password)
                console.log('  - password length:', profileData.password ? profileData.password.length : 0)
                console.log('  - password type:', typeof profileData.password)
                console.log('  - Full profileData JSON:', JSON.stringify(profileData, null, 2))
                
                // Create a copy of profileData to ensure password is included
                const insertPayload = {
                    user_id: profileData.user_id,
                    first_name: profileData.first_name,
                    last_name: profileData.last_name,
                    phone: profileData.phone,
                    country: profileData.country,
                    email: profileData.email,
                    password: profileData.password  // Explicitly include password
                }
                
                console.log('📊 Insert payload created:')
                console.log('  - password in payload:', !!insertPayload.password)
                console.log('  - password value:', insertPayload.password ? insertPayload.password.substring(0, 30) + '...' : 'NULL')
                
                // Log the exact JSON being sent
                console.log('📤 FULL INSERT PAYLOAD (JSON):')
                console.log(JSON.stringify(insertPayload, null, 2))
                
                // Double-check password is a string
                if (typeof insertPayload.password !== 'string') {
                    console.error('❌ Password is not a string! Type:', typeof insertPayload.password)
                    console.error('❌ Password value:', insertPayload.password)
                    throw new Error('Password must be a string')
                }
                
                // Verify password is not null or undefined
                if (!insertPayload.password || insertPayload.password === 'null' || insertPayload.password === 'undefined') {
                    console.error('❌ Password is null/undefined!')
                    throw new Error('Password cannot be null or undefined')
                }
                
                console.log('✅ Password validation passed')
                console.log('  - Password length:', insertPayload.password.length)
                console.log('  - Password first 50 chars:', insertPayload.password.substring(0, 50))
                    
                    const { data: insertData, error: profileError } = await window.supabaseClient
                        .from('user_profiles')
                    .insert(insertPayload)
                    .select('id, user_id, first_name, last_name, email, phone, country, password')  // Explicitly select password

                console.log('📊 Profile insert response:')
                console.log('  - Success:', !!insertData)
                console.log('  - Error:', profileError)
                console.log('  - Inserted data:', insertData)

                    if (profileError) {
                    console.error('❌ Full error details:', JSON.stringify(profileError, null, 2))
                    throw new Error(profileError.message || 'Failed to create account. Please try again.')
                }
                
                // Check if password was actually stored
                if (insertData && insertData[0]) {
                    const insertedRecord = insertData[0]
                    console.log('📊 Stored password check:')
                    console.log('  - Password in response:', !!insertedRecord.password)
                    console.log('  - Password value:', insertedRecord.password ? insertedRecord.password.substring(0, 30) + '...' : 'NULL')
                    console.log('  - Full inserted record:', JSON.stringify(insertedRecord, null, 2))
                    
                    if (!insertedRecord.password) {
                        console.error('❌ Password was NOT stored in database!')
                        console.error('❌ This means the password field was filtered out or set to NULL')
                        console.error('❌ Attempting to update password directly...')
                        
                        // Log the exact update payload
                        const updatePayload = { password: hashedPassword }
                        console.log('📤 UPDATE PAYLOAD:', JSON.stringify(updatePayload, null, 2))
                        console.log('📤 Password value to update:', hashedPassword ? hashedPassword.substring(0, 50) + '...' : 'NULL')
                        
                        // Try to update the password directly
                        const { data: updateData, error: updateError } = await window.supabaseClient
                            .from('user_profiles')
                            .update(updatePayload)
                            .eq('id', insertedRecord.id)
                            .select('id, password')
                        
                        console.log('📊 Update response:')
                        console.log('  - Success:', !!updateData)
                        console.log('  - Error:', updateError)
                        console.log('  - Updated data:', updateData)
                        
                        if (updateError) {
                            console.error('❌ Update password error:', updateError)
                            console.error('❌ Full error details:', JSON.stringify(updateError, null, 2))
                            console.error('❌ This suggests the password field may be protected by RLS or triggers')
                            throw new Error('Password field cannot be written to. Please check database RLS policies and triggers.')
                        } 
                        
                        // Re-query to check if password was stored
                        const { data: verifyData, error: verifyError } = await window.supabaseClient
                            .from('user_profiles')
                            .select('id, password')
                            .eq('id', insertedRecord.id)
                            .single()
                        
                        if (verifyError) {
                            console.error('❌ Error verifying password:', verifyError)
                        } else if (verifyData && verifyData.password) {
                            console.log('✅ Password updated and verified successfully!')
                            console.log('  - Password length:', verifyData.password.length)
                        } else {
                            console.error('❌ Password still NULL after UPDATE and verification')
                            console.error('❌ This strongly suggests a database trigger or RLS policy is blocking the password field')
                            throw new Error('Password field is being filtered out. Please check database triggers and RLS policies.')
                        }
                    } else {
                        console.log('✅ Password successfully stored in database!')
                        console.log('  - Password length:', insertedRecord.password.length)
                    }
                } else {
                    console.error('❌ No data returned from insert')
                    throw new Error('Account creation failed. No data returned.')
                }

                console.log('✅ User profile created successfully!')
                console.log('🎉 Account created successfully!')

                // Store user session (simple approach using localStorage)
                localStorage.setItem('user_id', userId)
                localStorage.setItem('user_email', userData.email)
                localStorage.setItem('authenticated', 'true')

                // Show success message
                showSuccessMessage('Account created successfully! Redirecting to your profile...')
                
                // Redirect to profile page after 2 seconds
                setTimeout(() => {
                    window.location.href = 'profile.html'
                }, 2000)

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
            const submitBtn = document.getElementById('submitBtn')
            showLoading(submitBtn, 'Signing In...')

            try {
                // Sanitize email before lookup
                const sanitizedEmail = sanitizeEmail(userData.email)
                console.log('🔍 Looking up user by email:', sanitizedEmail)
                
                // Look up user by email in user_profiles
                const { data: userProfile, error: lookupError } = await window.supabaseClient
                    .from('user_profiles')
                    .select('*')
                    .eq('email', sanitizedEmail)
                    .single()

                if (lookupError) {
                    if (lookupError.code === 'PGRST116') {
                        // No user found
                        console.log('❌ No account found with this email')
                        showErrorMessage('Invalid credentials. Please check your email and password.')
                        hideLoading(submitBtn, 'Sign In')
                        return
                    } else {
                        throw lookupError
                    }
                }

                if (!userProfile) {
                    console.log('❌ User profile not found')
                    showErrorMessage('Invalid credentials. Please check your email and password.')
                    hideLoading(submitBtn, 'Sign In')
                    return
                }

                console.log('✅ User profile found:', { ...userProfile, password: '***HIDDEN***' })

                // Verify password
                console.log('🔐 Verifying password...')
                console.log('  - User provided password:', '***PROVIDED***')
                console.log('  - Stored hash present:', !!userProfile.password)
                console.log('  - Stored hash length:', userProfile.password ? userProfile.password.length : 0)
                console.log('  - Stored hash preview:', userProfile.password ? userProfile.password.substring(0, 30) + '...' : 'NULL')
                
                if (!userProfile.password) {
                    console.error('❌ No password stored for this user')
                    showErrorMessage('Invalid credentials. Please check your email and password.')
                    hideLoading(submitBtn, 'Sign In')
                    return
                }
                
                const isPasswordValid = await window.verifyPassword(userData.password, userProfile.password)

                if (!isPasswordValid) {
                    console.error('❌ Password verification failed')
                    console.error('  - This could mean:')
                    console.error('    1. Wrong password provided')
                    console.error('    2. Password hash format mismatch')
                    console.error('    3. Stored hash is corrupted')
                    showErrorMessage('Invalid credentials. Please check your email and password.')
                    hideLoading(submitBtn, 'Sign In')
                    return
                }

                console.log('✅ Password verified successfully')
                console.log('✅ Login successful, user ID:', userProfile.user_id)

                // Store user session
                localStorage.setItem('user_id', userProfile.user_id)
                localStorage.setItem('user_email', userProfile.email)
                localStorage.setItem('authenticated', 'true')

                // Show success message
                showSuccessMessage('Login successful! Redirecting to your profile...')
                setTimeout(() => {
                    window.location.href = 'profile.html' // Redirect to profile page
                }, 1500)

            } catch (error) {
                console.error('Login error:', error)
                showErrorMessage(error.message || 'Invalid credentials. Please check your email and password.')
            } finally {
                hideLoading(submitBtn, 'Sign In')
            }
        })
    }
})

// Data sanitization functions
function sanitizeString(str) {
    if (!str || typeof str !== 'string') return ''
    // Remove leading/trailing whitespace and normalize
    return str.trim().replace(/\s+/g, ' ')
}

function sanitizeEmail(email) {
    if (!email || typeof email !== 'string') return ''
    // Trim and convert to lowercase
    return email.trim().toLowerCase()
}

function sanitizePhone(phone) {
    if (!phone || typeof phone !== 'string') return ''
    // Remove all non-digit characters except +
    let cleaned = phone.replace(/[^\d+]/g, '')
    // Ensure it starts with +
    if (!cleaned.startsWith('+')) {
        cleaned = '+' + cleaned
    }
    return cleaned
}

// Form validation functions
function validateSignupForm(userData) {
    const errors = []
    let isValid = true

    // Sanitize all inputs first
    userData.firstName = sanitizeString(userData.firstName)
    userData.lastName = sanitizeString(userData.lastName)
    userData.email = sanitizeEmail(userData.email)
    userData.phone = sanitizePhone(userData.phone)

    // First name validation
    if (!userData.firstName || userData.firstName.length < 2) {
        errors.push('First name must be at least 2 characters')
        isValid = false
    } else if (userData.firstName.length > 50) {
        errors.push('First name must be less than 50 characters')
        isValid = false
    } else if (!/^[a-zA-Z\s'-]+$/.test(userData.firstName)) {
        errors.push('First name can only contain letters, spaces, hyphens, and apostrophes')
        isValid = false
    }

    // Last name validation
    if (!userData.lastName || userData.lastName.length < 2) {
        errors.push('Last name must be at least 2 characters')
        isValid = false
    } else if (userData.lastName.length > 50) {
        errors.push('Last name must be less than 50 characters')
        isValid = false
    } else if (!/^[a-zA-Z\s'-]+$/.test(userData.lastName)) {
        errors.push('Last name can only contain letters, spaces, hyphens, and apostrophes')
        isValid = false
    }

    // Email validation - stricter format
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
    if (!userData.email) {
        errors.push('Email address is required')
        isValid = false
    } else if (!emailRegex.test(userData.email)) {
        errors.push('Please enter a valid email address (e.g., user@example.com)')
        isValid = false
    } else if (userData.email.length > 255) {
        errors.push('Email address is too long')
        isValid = false
    }

    // Phone validation
    if (userData.phone) {
        // Extract country code and local number
        const countryCodeMatch = userData.phone.match(/^\+(\d{1,4})/)
        if (!countryCodeMatch) {
            errors.push('Please enter a valid phone number with country code')
            isValid = false
        } else {
            const localNumber = userData.phone.replace(/^\+\d{1,4}/, '')
            // Validate local number length (typically 6-15 digits)
            if (localNumber.length < 6 || localNumber.length > 15) {
                errors.push('Phone number must be between 6 and 15 digits (excluding country code)')
                isValid = false
            }
            // Total phone length should be reasonable (country code + local number)
            if (userData.phone.length > 20) {
                errors.push('Phone number is too long')
                isValid = false
            }
        }
    }

    // Password validation
    if (!userData.password || userData.password.length < 8) {
        errors.push('Password must be at least 8 characters')
        isValid = false
    } else if (userData.password.length > 128) {
        errors.push('Password must be less than 128 characters')
        isValid = false
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(userData.password)) {
        // Optional: require at least one lowercase, one uppercase, and one number
        // Uncomment if you want stronger password requirements
        // errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number')
        // isValid = false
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
        showErrorMessage(errors.join('. '))
    }

    return isValid
}

function validateLoginForm(userData) {
    const errors = []
    let isValid = true

    // Sanitize inputs
    userData.email = sanitizeEmail(userData.email)
    userData.password = userData.password ? userData.password.trim() : ''

    // Email validation - stricter format
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
    if (!userData.email) {
        errors.push('Email address is required')
        isValid = false
    } else if (!emailRegex.test(userData.email)) {
        errors.push('Please enter a valid email address (e.g., user@example.com)')
        isValid = false
    }

    // Password validation
    if (!userData.password || userData.password.length < 1) {
        errors.push('Password is required')
        isValid = false
    }

    // Show errors if any
    if (!isValid) {
        showErrorMessage(errors.join('. '))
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

    // Create professional success message
    const successDiv = document.createElement('div')
    successDiv.className = 'success-message'
    successDiv.style.cssText = `
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        padding: 16px 20px;
        border-radius: 10px;
        margin: 20px 0;
        font-weight: 500;
        box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideDown 0.3s ease;
    `
    successDiv.innerHTML = `
        <i class="fas fa-check-circle" style="font-size: 20px;"></i>
        <span>${message}</span>
    `

    // Insert after form
    const form = document.getElementById('signupForm') || document.getElementById('loginForm')
    if (form) {
        form.parentNode.insertBefore(successDiv, form.nextSibling)
    }
}

// Add CSS animations
const style = document.createElement('style')
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideUp {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-10px);
        }
    }
`
document.head.appendChild(style)

function showErrorMessage(message) {
    // Remove any existing messages
    const existingMessage = document.querySelector('.error-message')
    if (existingMessage) {
        existingMessage.remove()
    }

    // Create professional error message
    const errorDiv = document.createElement('div')
    errorDiv.className = 'error-message'
    errorDiv.style.cssText = `
        background: linear-gradient(135deg, #f56565, #e53e3e);
        color: white;
        padding: 16px 20px;
        border-radius: 10px;
        margin: 20px 0;
        font-weight: 500;
        box-shadow: 0 4px 15px rgba(245, 101, 101, 0.3);
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideDown 0.3s ease;
    `
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-circle" style="font-size: 20px;"></i>
        <span>${message}</span>
    `

    // Insert after form
    const form = document.getElementById('signupForm') || document.getElementById('loginForm')
    if (form) {
        form.parentNode.insertBefore(errorDiv, form.nextSibling)
    }

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentElement) {
            errorDiv.style.animation = 'slideUp 0.3s ease'
            setTimeout(() => {
                if (errorDiv.parentElement) {
                    errorDiv.remove()
                }
            }, 300)
        }
    }, 5000)
}

// UUID generator function
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0
        const v = c === 'x' ? r : (r & 0x3 | 0x8)
        return v.toString(16)
    })
}
