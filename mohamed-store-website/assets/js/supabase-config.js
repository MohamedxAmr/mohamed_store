// Supabase Configuration
// Using CDN version instead of npm module

// Your actual Supabase project credentials
const supabaseUrl = 'https://hvxynnoijkwfxscmtcew.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2eHlubm9paWp3ZnhzY210Y2V3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ3MzQ0MDAsImV4cCI6MjA1MDMxMDQwMH0.Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8''

// Wait for supabase to be available from CDN
let supabaseClient;
if (typeof window !== 'undefined' && window.supabase) {
    const { createClient } = window.supabase;
    supabaseClient = createClient(supabaseUrl, supabaseKey);
} else {
    // Fallback - try to access global supabase
    const { createClient } = supabase;
    supabaseClient = createClient(supabaseUrl, supabaseKey);
}

export const supabase = supabaseClient;

// Database helper functions
export const db = {
    // User authentication
    async signUp(email, password, userData) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: userData
            }
        })
        return { data, error }
    },

    async signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        })
        return { data, error }
    },

    async signOut() {
        const { error } = await supabase.auth.signOut()
        return { error }
    },

    async getCurrentUser() {
        const { data: { user } } = await supabase.auth.getUser()
        return user
    },

    // Products
    async getProducts() {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })
        return { data, error }
    },

    async getProductById(id) {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single()
        return { data, error }
    },

    async getProductsByCategory(category) {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('category', category)
            .order('created_at', { ascending: false })
        return { data, error }
    },

    // Categories
    async getCategories() {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name')
        return { data, error }
    },

    // User profile
    async updateUserProfile(userId, profileData) {
        const { data, error } = await supabase
            .from('user_profiles')
            .upsert({
                user_id: userId,
                ...profileData,
                updated_at: new Date().toISOString()
            })
        return { data, error }
    },

    async getUserProfile(userId) {
        const { data, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('user_id', userId)
            .single()
        return { data, error }
    }
}

// Export default
export default supabase
