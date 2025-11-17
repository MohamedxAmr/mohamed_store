// Products data integration with Supabase
import { supabase, db } from './supabase-config.js'

// Product management functions
export const productManager = {
    // Load products from Supabase
    async loadProducts() {
        try {
            const { data, error } = await db.getProducts()
            if (error) throw error
            return data || []
        } catch (error) {
            console.error('Error loading products:', error)
            return []
        }
    },

    // Load products by category
    async loadProductsByCategory(category) {
        try {
            const { data, error } = await db.getProductsByCategory(category)
            if (error) throw error
            return data || []
        } catch (error) {
            console.error('Error loading products by category:', error)
            return []
        }
    },

    // Load featured products
    async loadFeaturedProducts() {
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('is_featured', true)
                .eq('is_active', true)
                .order('created_at', { ascending: false })
                .limit(8)
            
            if (error) throw error
            return data || []
        } catch (error) {
            console.error('Error loading featured products:', error)
            return []
        }
    },

    // Load categories
    async loadCategories() {
        try {
            const { data, error } = await db.getCategories()
            if (error) throw error
            return data || []
        } catch (error) {
            console.error('Error loading categories:', error)
            return []
        }
    },

    // Search products
    async searchProducts(query) {
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
                .eq('is_active', true)
                .order('created_at', { ascending: false })
            
            if (error) throw error
            return data || []
        } catch (error) {
            console.error('Error searching products:', error)
            return []
        }
    }
}

// Initialize products on page load
document.addEventListener('DOMContentLoaded', async () => {
    // Only run on homepage
    if (document.body.classList.contains('homepage')) {
        await initializeHomepageProducts()
    }
})

// Initialize homepage products
async function initializeHomepageProducts() {
    try {
        // Load featured products
        const featuredProducts = await productManager.loadFeaturedProducts()
        
        // Update featured products section
        updateFeaturedProducts(featuredProducts)
        
        // Load categories
        const categories = await productManager.loadCategories()
        
        // Update categories section
        updateCategories(categories)
        
    } catch (error) {
        console.error('Error initializing homepage products:', error)
    }
}

// Update featured products section
function updateFeaturedProducts(products) {
    const productsGrid = document.querySelector('.products-grid')
    if (!productsGrid || !products.length) return

    // Clear existing products
    productsGrid.innerHTML = ''

    // Add products to grid
    products.forEach(product => {
        const productCard = createProductCard(product)
        productsGrid.appendChild(productCard)
    })
}

// Update categories section
function updateCategories(categories) {
    const categoriesGrid = document.querySelector('.categories-grid')
    if (!categoriesGrid || !categories.length) return

    // Clear existing categories
    categoriesGrid.innerHTML = ''

    // Add categories to grid
    categories.forEach(category => {
        const categoryCard = createCategoryCard(category)
        categoriesGrid.appendChild(categoryCard)
    })
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div')
    card.className = 'product-card'
    
    const discountPercentage = product.original_price 
        ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
        : 0

    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image_url}" alt="${product.name}" onerror="this.src='assets/images/placeholder.jpg'">
            ${product.is_featured ? '<div class="product-badge">Featured</div>' : ''}
            ${discountPercentage > 0 ? `<div class="discount-badge">-${discountPercentage}%</div>` : ''}
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <div class="product-rating">
                <div class="stars">
                    ${generateStars(product.rating)}
                </div>
                <span class="rating-text">(${product.review_count})</span>
            </div>
            <div class="product-price">
                <span class="current-price">$${product.price}</span>
                ${product.original_price ? `<span class="original-price">$${product.original_price}</span>` : ''}
            </div>
            <div class="product-actions">
                <button class="btn btn-primary btn-small" onclick="addToCart('${product.id}')">Add to Cart</button>
            </div>
        </div>
    `
    
    return card
}

// Create category card element
function createCategoryCard(category) {
    const card = document.createElement('div')
    card.className = 'category-card'
    
    card.innerHTML = `
        <div class="category-image">
            <img src="${category.image_url}" alt="${category.name}" onerror="this.src='assets/images/placeholder.jpg'">
        </div>
        <div class="category-content">
            <h3>${category.name}</h3>
            <p>${category.description || 'Explore our collection'}</p>
            <a href="#" class="category-link" onclick="filterByCategory('${category.name}')">
                Explore ${category.name} <i class="fas fa-arrow-right"></i>
            </a>
        </div>
    `
    
    return card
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

// Add to cart function
window.addToCart = async function(productId) {
    try {
        const user = await db.getCurrentUser()
        if (!user) {
            showMessage('Please log in to add items to cart', 'warning')
            return
        }

        // Add to cart logic here
        showMessage('Product added to cart!', 'success')
    } catch (error) {
        console.error('Error adding to cart:', error)
        showMessage('Failed to add product to cart', 'error')
    }
}

// Filter by category function
window.filterByCategory = function(category) {
    // Scroll to products section
    const productsSection = document.getElementById('products')
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' })
    }
    
    // Filter products by category
    loadProductsByCategory(category)
}

// Load products by category
async function loadProductsByCategory(category) {
    try {
        const products = await productManager.loadProductsByCategory(category)
        updateFeaturedProducts(products)
    } catch (error) {
        console.error('Error loading products by category:', error)
    }
}

// Search products function
window.searchProducts = async function(query) {
    if (!query.trim()) return
    
    try {
        const products = await productManager.searchProducts(query)
        updateFeaturedProducts(products)
        
        // Update section title
        const sectionTitle = document.querySelector('#products .section-title')
        if (sectionTitle) {
            sectionTitle.textContent = `Search Results for "${query}"`
        }
    } catch (error) {
        console.error('Error searching products:', error)
    }
}

// Show message function
function showMessage(message, type = 'info') {
    const notification = document.createElement('div')
    notification.className = `notification notification-${type}`
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">
                ${type === 'success' ? '✓' : type === 'error' ? '⚠️' : 'ℹ️'}
            </div>
            <div class="notification-text">${message}</div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #48bb78, #38a169)' : 
                     type === 'error' ? 'linear-gradient(135deg, #f56565, #e53e3e)' : 
                     'linear-gradient(135deg, #4299e1, #3182ce)'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        max-width: 400px;
        animation: slideIn 0.3s ease;
    `

    document.body.appendChild(notification)

    // Auto remove after 3 seconds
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

// Make showMessage globally available
window.showMessage = showMessage
