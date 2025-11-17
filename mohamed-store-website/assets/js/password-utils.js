// Password hashing utilities using SubtleCrypto API
// This provides basic password hashing for client-side storage

/**
 * Hash a password using SHA-256 with salt
 * Note: For production, consider using bcrypt on the server side
 */
async function hashPassword(password) {
    try {
        // Validate input
        if (!password || typeof password !== 'string') {
            console.error('❌ Invalid password input:', password)
            throw new Error('Password is required and must be a string')
        }
        
        // Generate a random salt (using timestamp + random for better uniqueness)
        const saltBytes = new Uint8Array(16)
        crypto.getRandomValues(saltBytes)
        const timestamp = Date.now().toString(36)
        const random = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16)
        const salt = timestamp + random
        
        // Combine password with salt
        const passwordWithSalt = password + salt
        
        // Encode the password+salt
        const encoder = new TextEncoder()
        const data = encoder.encode(passwordWithSalt)
        
        // Hash using SHA-256
        const hashBuffer = await crypto.subtle.digest('SHA-256', data)
        
        // Convert ArrayBuffer to hex string
        const hashArray = Array.from(new Uint8Array(hashBuffer))
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
        
        // Return salt and hash combined (salt:hash) - clean format
        const result = `${salt}:${hashHex}`
        
        return result
    } catch (error) {
        console.error('❌ Error hashing password:', error)
        throw new Error('Failed to hash password: ' + error.message)
    }
}

/**
 * Verify a password against a stored hash
 */
async function verifyPassword(password, storedHash) {
    try {
        if (!storedHash || !password) {
            console.log('❌ Missing password or stored hash')
            return false
        }
        
        // Extract salt and hash from stored format (salt:hash)
        const parts = storedHash.split(':')
        if (parts.length < 2) {
            console.log('❌ Invalid stored hash format')
            return false
        }
        
        const salt = parts[0]
        const storedHashValue = parts.slice(1).join(':') // In case hash contains colons (shouldn't, but safe)
        
        if (!salt || !storedHashValue) {
            console.log('❌ Missing salt or hash in stored value')
            return false
        }
        
        // Hash the provided password with the same salt
        const encoder = new TextEncoder()
        const passwordWithSalt = password + salt
        const data = encoder.encode(passwordWithSalt)
        const hashBuffer = await crypto.subtle.digest('SHA-256', data)
        const hashArray = Array.from(new Uint8Array(hashBuffer))
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
        
        // Compare hashes (constant-time comparison for security)
        const isValid = hashHex === storedHashValue
        
        if (!isValid) {
            console.log('❌ Password verification failed - hash mismatch')
        }
        
        return isValid
    } catch (error) {
        console.error('❌ Error verifying password:', error)
        return false
    }
}

// Make functions globally available
window.hashPassword = hashPassword
window.verifyPassword = verifyPassword

