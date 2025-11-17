// Profile Page JavaScript
console.log('🔧 Profile.js loaded')

// Global state
let currentUser = null
let userProfile = null
let allProducts = []
let filteredProducts = []
let currentCategory = 'all'
let cartItems = []

// Initialize page when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    console.log('📄 Profile page DOM loaded')
    
    // Check authentication
    await checkAuth()
    
    // Load user data
    await loadUserData()
    
    // Load products
    await loadProducts()
    
    // Load cart
    await loadCart()
    
    // Setup event listeners
    setupEventListeners()
    
    // Setup sidebar navigation
    setupSidebarNavigation()
    
    // Setup search
    setupSearch()
    
    // Load dashboard data
    updateDashboard()
})

// Check if user is authenticated
async function checkAuth() {
    try {
        // Check localStorage for authentication
        const authenticated = localStorage.getItem('authenticated')
        const userId = localStorage.getItem('user_id')
        const userEmail = localStorage.getItem('user_email')

        if (!authenticated || !userId || !userEmail) {
            // Redirect to login if not authenticated
            window.location.href = 'login.html'
            return
        }

        // Set current user from localStorage
        currentUser = {
            id: userId,
            email: userEmail
        }

        console.log('✅ User authenticated:', currentUser.id)
    } catch (error) {
        console.error('❌ Auth check failed:', error)
        window.location.href = 'login.html'
    }
}

// Load user data and profile
async function loadUserData() {
    try {
        if (!currentUser) return

        // Load user profile from user_profiles table
        const { data, error } = await window.supabaseClient
            .from('user_profiles')
            .select('*')
            .eq('user_id', currentUser.id)
            .single()

        if (error && error.code !== 'PGRST116') {
            console.error('Error loading user profile:', error)
        } else if (data) {
            userProfile = data
            updateProfileUI()
        } else {
            // Create a basic profile display from stored user data
            userProfile = {
                first_name: currentUser.email?.split('@')[0] || 'User',
                last_name: '',
                email: currentUser.email || 'No email'
            }
            updateProfileUI()
        }

        // Load user orders count
        await loadOrderStats()
    } catch (error) {
        console.error('Error loading user data:', error)
    }
}

// Setup sidebar navigation
function setupSidebarNavigation() {
    const navItems = document.querySelectorAll('.sidebar-nav-item')
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault()
            const section = item.getAttribute('data-section')
            showSection(section)
        })
    })
}

// Show specific section
window.showSection = function(section) {
    // Hide all sections
    document.querySelectorAll('.profile-section').forEach(sec => {
        sec.classList.remove('active')
    })
    
    // Remove active from all nav items
    document.querySelectorAll('.sidebar-nav-item').forEach(item => {
        item.classList.remove('active')
    })
    
    // Show selected section
    const targetSection = document.getElementById(`${section}-section`)
    if (targetSection) {
        targetSection.classList.add('active')
    }
    
    // Activate nav item
    const navItem = document.querySelector(`[data-section="${section}"]`)
    if (navItem) {
        navItem.classList.add('active')
    }
    
    // Update URL hash
    window.location.hash = section
}

// Handle hash changes
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.substring(1) || 'dashboard'
    showSection(hash)
})

// Initialize section from hash
if (window.location.hash) {
    const hash = window.location.hash.substring(1)
    showSection(hash)
}

// Update dashboard with stats
function updateDashboard() {
    // Update sidebar user info
    const sidebarUserName = document.getElementById('sidebarUserName')
    const sidebarUserEmail = document.getElementById('sidebarUserEmail')
    
    if (sidebarUserName && userProfile) {
        const fullName = `${userProfile.first_name || ''} ${userProfile.last_name || ''}`.trim() || 'User'
        sidebarUserName.textContent = fullName
    }
    
    if (sidebarUserEmail && currentUser) {
        sidebarUserEmail.textContent = currentUser.email || 'No email'
    }
    
    // Update dashboard stats
    const dashboardOrders = document.getElementById('dashboardOrders')
    const dashboardPending = document.getElementById('dashboardPending')
    const dashboardWishlist = document.getElementById('dashboardWishlist')
    const dashboardCart = document.getElementById('dashboardCart')
    
    if (dashboardOrders) dashboardOrders.textContent = '0'
    if (dashboardPending) dashboardPending.textContent = '0'
    if (dashboardWishlist) dashboardWishlist.textContent = '0'
    if (dashboardCart) dashboardCart.textContent = cartItems.length || '0'
    
    // Update account form
    updateAccountForm()
}

// Update account form with user data
function updateAccountForm() {
    if (!userProfile) return
    
    const firstNameInput = document.getElementById('firstName')
    const lastNameInput = document.getElementById('lastName')
    const emailInput = document.getElementById('email')
    const phoneInput = document.getElementById('phone')
    const dateOfBirthInput = document.getElementById('dateOfBirth')
    
    if (firstNameInput) firstNameInput.value = userProfile.first_name || ''
    if (lastNameInput) lastNameInput.value = userProfile.last_name || ''
    if (emailInput) emailInput.value = currentUser?.email || ''
    if (phoneInput) phoneInput.value = userProfile.phone || ''
    if (dateOfBirthInput && userProfile.date_of_birth) {
        dateOfBirthInput.value = userProfile.date_of_birth
    }
}

// Handle account form submission
document.addEventListener('DOMContentLoaded', () => {
    const accountForm = document.getElementById('accountForm')
    if (accountForm) {
        accountForm.addEventListener('submit', async (e) => {
            e.preventDefault()
            await saveAccountInfo()
        })
    }
    
    const passwordForm = document.getElementById('passwordForm')
    if (passwordForm) {
        passwordForm.addEventListener('submit', async (e) => {
            e.preventDefault()
            await changePassword()
        })
    }
})

// Save account information
async function saveAccountInfo() {
    try {
        const formData = new FormData(document.getElementById('accountForm'))
        const updateData = {
            first_name: formData.get('firstName'),
            last_name: formData.get('lastName'),
            phone: formData.get('phone'),
            date_of_birth: formData.get('dateOfBirth')
        }
        
        const { data, error } = await window.supabaseClient
            .from('user_profiles')
            .update(updateData)
            .eq('user_id', currentUser.id)
        
        if (error) throw error
        
        userProfile = { ...userProfile, ...updateData }
        alert('Account information updated successfully!')
    } catch (error) {
        console.error('Error updating account:', error)
        alert('Failed to update account information')
    }
}

// Change password
async function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value
    const newPassword = document.getElementById('newPassword').value
    const confirmPassword = document.getElementById('confirmPassword').value
    
    if (newPassword !== confirmPassword) {
        alert('New passwords do not match')
        return
    }
    
    // Verify current password
    const { data: profile } = await window.supabaseClient
        .from('user_profiles')
        .select('password')
        .eq('user_id', currentUser.id)
        .single()
    
    if (!profile || !profile.password) {
        alert('Current password verification failed')
        return
    }
    
    const isValid = await window.verifyPassword(currentPassword, profile.password)
    if (!isValid) {
        alert('Current password is incorrect')
        return
    }
    
    // Hash and update password
    const hashedPassword = await window.hashPassword(newPassword)
    const { error } = await window.supabaseClient
        .from('user_profiles')
        .update({ password: hashedPassword })
        .eq('user_id', currentUser.id)
    
    if (error) {
        alert('Failed to update password')
        return
    }
    
    alert('Password updated successfully!')
    document.getElementById('passwordForm').reset()
}

// Update profile UI with user data
function updateProfileUI() {
    if (!userProfile) return

    const fullName = `${userProfile.first_name || ''} ${userProfile.last_name || ''}`.trim() || userProfile.email?.split('@')[0] || 'User'
    
    // Update header user name
    const userNameEl = document.getElementById('userName')
    if (userNameEl) userNameEl.textContent = fullName
    
    // Update dashboard
    updateDashboard()
}

// Helper functions for modals
window.showAddAddressModal = function() {
    alert('Add address functionality coming soon!')
}

window.showAddPaymentModal = function() {
    alert('Add payment method functionality coming soon!')
}

window.editAddress = function(id) {
    alert('Edit address functionality coming soon!')
}

window.deleteAddress = function(id) {
    if (confirm('Are you sure you want to delete this address?')) {
        alert('Delete address functionality coming soon!')
    }
}

window.resetAccountForm = function() {
    updateAccountForm()
}

window.editProfile = function() {
    showSection('account')
}

// Load order statistics
async function loadOrderStats() {
    try {
        if (!currentUser) return

        const { data: orders, error } = await window.supabaseClient
            .from('orders')
            .select('id')
            .eq('user_id', currentUser.id)

        if (!error && orders) {
            document.getElementById('totalOrders').textContent = orders.length
        }
    } catch (error) {
        console.error('Error loading order stats:', error)
    }
}

// Load products from database
async function loadProducts() {
    try {
        showLoading(true)
        
        const { data, error } = await window.db.getProducts()
        
        if (error) {
            console.error('Error loading products:', error)
            showError('Failed to load products. Please try again.')
            return
        }

        allProducts = data || []
        filteredProducts = [...allProducts]
        
        displayProducts(filteredProducts)
        showLoading(false)
        
    } catch (error) {
        console.error('Error loading products:', error)
        showError('Failed to load products. Please try again.')
        showLoading(false)
    }
}

// Display products in grid
function displayProducts(products) {
    const productsGrid = document.getElementById('productsGrid')
    const emptyState = document.getElementById('emptyState')
    
    if (!products || products.length === 0) {
        productsGrid.innerHTML = ''
        emptyState.style.display = 'flex'
        return
    }

    emptyState.style.display = 'none'
    productsGrid.innerHTML = products.map(product => createProductCard(product)).join('')
}

// Create product card HTML
function createProductCard(product) {
    const discountPercentage = product.original_price 
        ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
        : 0
    
    const stars = generateStars(product.rating || 0)
    
    return `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image_url || 'assets/images/placeholder.jpg'}" 
                     alt="${product.name}" 
                     onerror="this.src='assets/images/placeholder.jpg'">
                ${product.is_featured ? '<div class="product-badge">Featured</div>' : ''}
                ${discountPercentage > 0 ? `<div class="discount-badge">-${discountPercentage}%</div>` : ''}
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <div class="product-rating">
                    <div class="stars">${stars}</div>
                    <span class="rating-text">(${product.review_count || 0} reviews)</span>
                </div>
                <div class="product-price">
                    <span class="current-price">$${parseFloat(product.price).toFixed(2)}</span>
                    ${product.original_price ? `<span class="original-price">$${parseFloat(product.original_price).toFixed(2)}</span>` : ''}
                </div>
                <div class="product-stock">
                    ${product.stock_quantity > 0 
                        ? `<span class="in-stock"><i class="fas fa-check-circle"></i> In Stock</span>` 
                        : `<span class="out-of-stock"><i class="fas fa-times-circle"></i> Out of Stock</span>`}
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-small" onclick="addToCart('${product.id}')" ${product.stock_quantity === 0 ? 'disabled' : ''}>
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn btn-outline btn-small" onclick="viewProduct('${product.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </div>
            </div>
        </div>
    `
}

// Generate star rating HTML
function generateStars(rating) {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)
    
    let stars = ''
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>'
    }
    
    // Half star
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>'
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>'
    }
    
    return stars
}

// Filter products by category
window.filterCategory = function(category) {
    currentCategory = category
    
    // Update active tab
    document.querySelectorAll('.category-tab').forEach(tab => {
        tab.classList.remove('active')
        if (tab.dataset.category === category) {
            tab.classList.add('active')
        }
    })
    
    // Filter products
    if (category === 'all') {
        filteredProducts = [...allProducts]
    } else {
        filteredProducts = allProducts.filter(p => p.category === category)
    }
    
    displayProducts(filteredProducts)
    updateProductsTitle()
}

// Update products section title
function updateProductsTitle() {
    const titleElement = document.getElementById('productsTitle')
    if (currentCategory === 'all') {
        titleElement.textContent = 'All Products'
    } else {
        titleElement.textContent = `${currentCategory} Products`
    }
}

// Sort products
window.sortProducts = function() {
    const sortValue = document.getElementById('sortSelect').value
    
    const sorted = [...filteredProducts].sort((a, b) => {
        switch (sortValue) {
            case 'price-low':
                return parseFloat(a.price) - parseFloat(b.price)
            case 'price-high':
                return parseFloat(b.price) - parseFloat(a.price)
            case 'rating':
                return (b.rating || 0) - (a.rating || 0)
            case 'newest':
            default:
                return new Date(b.created_at) - new Date(a.created_at)
        }
    })
    
    displayProducts(sorted)
}

// Search functionality
function setupSearch() {
    const searchInput = document.getElementById('searchInput')
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch()
            }
        })
    }
}

window.handleSearch = function() {
    const query = document.getElementById('searchInput').value.trim()
    
    if (!query) {
        filteredProducts = [...allProducts]
        displayProducts(filteredProducts)
        updateProductsTitle()
        return
    }
    
    // Search in product name and description
    filteredProducts = allProducts.filter(product => 
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(query.toLowerCase()))
    )
    
    displayProducts(filteredProducts)
    document.getElementById('productsTitle').textContent = `Search Results for "${query}"`
}

// Add to cart
window.addToCart = async function(productId) {
    try {
        if (!currentUser) {
            window.location.href = 'login.html'
            return
        }

        const product = allProducts.find(p => p.id === productId)
        if (!product) {
            showMessage('Product not found', 'error')
            return
        }

        // Check if item already in cart
        const { data: existingCartItem, error: checkError } = await window.supabaseClient
            .from('cart')
            .select('*')
            .eq('user_id', currentUser.id)
            .eq('product_id', productId)
            .single()

        if (existingCartItem) {
            // Update quantity
            const { error: updateError } = await window.supabaseClient
                .from('cart')
                .update({ quantity: existingCartItem.quantity + 1 })
                .eq('id', existingCartItem.id)

            if (updateError) throw updateError
        } else {
            // Add new item
            const { error: insertError } = await window.supabaseClient
                .from('cart')
                .insert({
                    user_id: currentUser.id,
                    product_id: productId,
                    quantity: 1
                })

            if (insertError) throw insertError
        }

        showMessage(`${product.name} added to cart!`, 'success')
        await loadCart()
        
    } catch (error) {
        console.error('Error adding to cart:', error)
        showMessage('Failed to add product to cart', 'error')
    }
}

// Load cart items
async function loadCart() {
    try {
        if (!currentUser) return

        const { data, error } = await window.supabaseClient
            .from('cart')
            .select(`
                *,
                products (*)
            `)
            .eq('user_id', currentUser.id)

        if (error) throw error

        cartItems = data || []
        
        // Update cart count
        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)
        document.getElementById('cartItemsCount').textContent = totalItems
        document.getElementById('cartCount').textContent = totalItems
        
    } catch (error) {
        console.error('Error loading cart:', error)
    }
}

// Show cart modal
window.showCart = async function() {
    await loadCart()
    const modal = document.getElementById('cartModal')
    modal.style.display = 'flex'
    
    // Display cart items
    displayCartItems()
}

// Display cart items
function displayCartItems() {
    const cartItemsContainer = document.getElementById('cartItems')
    const cartTotalElement = document.getElementById('cartTotal')
    
    if (!cartItems || cartItems.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>'
        cartTotalElement.textContent = '0.00'
        return
    }

    cartItemsContainer.innerHTML = cartItems.map(item => {
        const product = item.products
        const total = parseFloat(product.price) * item.quantity
        
        return `
            <div class="cart-item">
                <img src="${product.image_url || 'assets/images/placeholder.jpg'}" alt="${product.name}">
                <div class="cart-item-info">
                    <h4>${product.name}</h4>
                    <p>$${parseFloat(product.price).toFixed(2)} each</p>
                </div>
                <div class="cart-item-quantity">
                    <button onclick="updateCartQuantity('${item.id}', ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartQuantity('${item.id}', ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-price">
                    $${total.toFixed(2)}
                </div>
                <button class="remove-item" onclick="removeFromCart('${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `
    }).join('')

    // Calculate total
    const total = cartItems.reduce((sum, item) => {
        return sum + (parseFloat(item.products.price) * item.quantity)
    }, 0)
    
    cartTotalElement.textContent = total.toFixed(2)
}

// Update cart quantity
window.updateCartQuantity = async function(cartItemId, newQuantity) {
    if (newQuantity < 1) {
        await removeFromCart(cartItemId)
        return
    }

    try {
        const { error } = await window.supabaseClient
            .from('cart')
            .update({ quantity: newQuantity })
            .eq('id', cartItemId)

        if (error) throw error

        await loadCart()
        displayCartItems()
        
    } catch (error) {
        console.error('Error updating cart quantity:', error)
        showMessage('Failed to update cart', 'error')
    }
}

// Remove from cart
window.removeFromCart = async function(cartItemId) {
    try {
        const { error } = await window.supabaseClient
            .from('cart')
            .delete()
            .eq('id', cartItemId)

        if (error) throw error

        showMessage('Item removed from cart', 'success')
        await loadCart()
        displayCartItems()
        
    } catch (error) {
        console.error('Error removing from cart:', error)
        showMessage('Failed to remove item', 'error')
    }
}

// Close cart modal
window.closeCart = function() {
    document.getElementById('cartModal').style.display = 'none'
}

// Checkout
window.checkout = function() {
    if (cartItems.length === 0) {
        showMessage('Your cart is empty', 'warning')
        return
    }
    
    showMessage('Checkout functionality coming soon!', 'info')
    // TODO: Implement checkout
}

// View product details
window.viewProduct = function(productId) {
    // TODO: Implement product detail page
    showMessage('Product detail page coming soon!', 'info')
}

// Edit profile
window.editProfile = function() {
    showMessage('Profile editing coming soon!', 'info')
    // TODO: Implement profile editing
}

// Sign out
window.handleSignOut = async function() {
    try {
        // Clear localStorage
        localStorage.removeItem('user_id')
        localStorage.removeItem('user_email')
        localStorage.removeItem('authenticated')
        
        // Redirect to login
        window.location.href = 'login.html'
    } catch (error) {
        console.error('Error signing out:', error)
        showMessage('Failed to sign out', 'error')
    }
}

// Setup event listeners
function setupEventListeners() {
    // User dropdown menu
    const userMenuBtn = document.getElementById('userMenuBtn')
    const userDropdown = document.getElementById('userDropdown')
    
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation()
            userDropdown.classList.toggle('show')
        })
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (userDropdown && !userDropdown.contains(e.target) && !userMenuBtn.contains(e.target)) {
            userDropdown.classList.remove('show')
        }
    })

    // Close modal when clicking outside
    const cartModal = document.getElementById('cartModal')
    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) {
                closeCart()
            }
        })
    }
}

// Toggle mobile menu
window.toggleMobileMenu = function() {
    const nav = document.querySelector('.nav')
    nav.classList.toggle('mobile-active')
}

// Show/hide loading indicator
function showLoading(show) {
    const loader = document.getElementById('loadingIndicator')
    if (loader) {
        loader.style.display = show ? 'flex' : 'none'
    }
}

// Show message toast
function showMessage(message, type = 'info') {
    const notification = document.createElement('div')
    notification.className = `notification notification-${type}`
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">
                ${type === 'success' ? '✓' : type === 'error' ? '⚠️' : type === 'warning' ? '⚠' : 'ℹ️'}
            </div>
            <div class="notification-text">${message}</div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #48bb78, #38a169)' : 
                     type === 'error' ? 'linear-gradient(135deg, #f56565, #e53e3e)' : 
                     type === 'warning' ? 'linear-gradient(135deg, #ed8936, #dd6b20)' :
                     'linear-gradient(135deg, #4299e1, #3182ce)'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        max-width: 400px;
        animation: slideIn 0.3s ease;
    `

    document.body.appendChild(notification)

    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease'
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove()
                }
            }, 300)
        }
    }, 3000)
}

// Show error message
function showError(message) {
    showMessage(message, 'error')
}

// Make showMessage globally available
window.showMessage = showMessage

// Add CSS animations
const style = document.createElement('style')
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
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
            transform: translateX(400px);
            opacity: 0;
        }
    }
`
document.head.appendChild(style)

