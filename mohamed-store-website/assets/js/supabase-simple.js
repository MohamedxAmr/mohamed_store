// Supabase Configuration - Simple version without modules
// This file will be loaded after the CDN script

// Your actual Supabase project credentials
const supabaseUrl = 'https://hvxynnoijkwfxscmtcew.supabase.co'
// TODO: Replace this with your actual anon key from Supabase dashboard
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2eHlubm9pamt3ZnhzY210Y2V3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5NjE0OTYsImV4cCI6MjA3NjUzNzQ5Nn0.EkGn6WiGN37XGYri-T3DjceMn2GLpUhUjwIpj-_1ps8'

// Create Supabase client using global supabase from CDN
window.supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey)

// Database helper functions
window.db = {
    // User authentication
    async signUp(email, password, userData) {
        const { data, error } = await window.supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: userData
            }
        })
        return { data, error }
    },

    async signIn(email, password) {
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email,
            password
        })
        return { data, error }
    },

    async signOut() {
        const { error } = await window.supabaseClient.auth.signOut()
        return { error }
    },

    async getCurrentUser() {
        const { data: { user } } = await window.supabaseClient.auth.getUser()
        return user
    },

    // Products
    async getProducts() {
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })
        return { data, error }
    },

    async getProductById(id) {
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .eq('id', id)
            .single()
        return { data, error }
    },

    async getProductsByCategory(category) {
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .eq('category', category)
            .order('created_at', { ascending: false })
        return { data, error }
    },

    // Categories
    async getCategories() {
        const { data, error } = await window.supabaseClient
            .from('categories')
            .select('*')
            .order('name')
        return { data, error }
    },

    // User profile
    async updateUserProfile(userId, profileData) {
        const { data, error } = await window.supabaseClient
            .from('user_profiles')
            .upsert({
                user_id: userId,
                ...profileData,
                updated_at: new Date().toISOString()
            })
        return { data, error }
    },

    async getUserProfile(userId) {
        const { data, error } = await window.supabaseClient
            .from('user_profiles')
            .select('*')
            .eq('user_id', userId)
            .single()
        return { data, error }
    }
}

console.log('🔧 Supabase simple config loaded')
