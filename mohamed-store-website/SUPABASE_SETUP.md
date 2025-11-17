# Supabase Setup Guide for Mohamed Store

## 🚀 Quick Setup Steps

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: Mohamed Store
   - **Database Password**: Create a strong password
   - **Region**: Choose closest to Turkey
6. Click "Create new project"
7. Wait for project to be ready (2-3 minutes)

### 2. Get Your Project Credentials
1. Go to your project dashboard
2. Click on "Settings" (gear icon)
3. Click on "API"
4. Copy the following:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **Anon/Public Key** (starts with `eyJ...`)

### 3. Update Configuration
1. Open `assets/js/supabase-config.js`
2. Replace the placeholder values:
   ```javascript
   const supabaseUrl = 'YOUR_SUPABASE_URL' // Replace with your Project URL
   const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY' // Replace with your Anon Key
   ```

### 4. Set Up Database Schema
1. In your Supabase dashboard, go to "SQL Editor"
2. Click "New Query"
3. Copy and paste the entire content from `database-schema.sql`
4. Click "Run" to execute the SQL
5. Wait for all tables to be created

### 5. Configure Authentication
1. Go to "Authentication" → "Settings"
2. Under "Site URL", add: `http://localhost:3000` (for development)
3. Under "Redirect URLs", add:
   - `http://localhost:3000/index.html`
   - `http://localhost:3000/login.html`
   - `http://localhost:3000/signup.html`

### 6. Enable Email Authentication
1. Go to "Authentication" → "Settings"
2. Under "Auth Providers", make sure "Email" is enabled
3. Configure your email settings (optional for development)

## 📊 Database Tables Created

### Core Tables:
- **categories** - Product categories (Electronics, Clothing)
- **products** - Product information with pricing and images
- **user_profiles** - Extended user information
- **cart** - Shopping cart items
- **orders** - Customer orders
- **order_items** - Individual items in orders
- **reviews** - Product reviews and ratings

### Sample Data:
- 2 categories (Electronics, Clothing)
- 4 sample products with images
- Proper relationships and constraints

## 🔐 Security Features

### Row Level Security (RLS):
- Users can only access their own data
- Public read access for products and categories
- Secure authentication required for user actions

### Policies:
- Categories: Public read access
- Products: Public read access
- User profiles: Users can only access their own
- Cart: Users can only access their own cart
- Orders: Users can only access their own orders
- Reviews: Public read, authenticated write

## 🚀 Testing Your Setup

### 1. Test Database Connection
1. Open your website in browser
2. Open browser console (F12)
3. Check for any Supabase connection errors

### 2. Test Authentication
1. Go to signup page
2. Create a test account
3. Check if account is created in Supabase dashboard
4. Test login functionality

### 3. Test Products
1. Go to homepage
2. Check if products load from database
3. Test search functionality
4. Test category filtering

## 🛠️ Development Tips

### Local Development:
1. Use a local server (not file:// protocol)
2. Recommended: `python -m http.server 8000` or `npx serve`
3. Access via `http://localhost:8000`

### Debugging:
1. Check browser console for errors
2. Check Supabase dashboard for database logs
3. Use Supabase dashboard to inspect data

### Common Issues:
1. **CORS errors**: Make sure you're using a local server
2. **Authentication errors**: Check your API keys
3. **Database errors**: Verify SQL schema was executed correctly

## 📱 Production Deployment

### When ready for production:
1. Update Site URL in Supabase settings
2. Add your domain to Redirect URLs
3. Configure email authentication
4. Set up proper security policies
5. Enable SSL/HTTPS

## 🔧 Customization

### Adding New Products:
1. Go to Supabase dashboard
2. Navigate to "Table Editor"
3. Select "products" table
4. Click "Insert" → "Insert row"
5. Fill in product details

### Adding New Categories:
1. Go to "Table Editor"
2. Select "categories" table
3. Add new category with name and description

## 📞 Support

If you encounter issues:
1. Check Supabase documentation
2. Check browser console for errors
3. Verify all configuration steps were completed
4. Test with sample data first

## 🎯 Next Steps

After setup is complete:
1. Test all functionality
2. Add more products via Supabase dashboard
3. Customize styling as needed
4. Set up email notifications
5. Configure payment processing (Stripe, etc.)
