# Micro Feed

A React Native app with Supabase authentication.

## Features

- **Authentication System**: Sign up, sign in, and sign out functionality
- **Multiple Sign-in Methods**: Password-based authentication and magic link authentication
- **User Profile**: Display user information including username, email, and account details
- **Protected Routes**: Automatic redirection based on authentication state
- **Modern UI**: Clean and responsive design with proper keyboard handling

## Setup

1. **Environment Variables**: Make sure you have the following environment variables set:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_API_KEY=your_supabase_anon_key
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run the App**:
   ```bash
   npm start
   ```

## Authentication Flow

1. **App Launch**: The app checks for existing authentication
2. **Unauthenticated Users**: Redirected to the login screen
3. **Login Options**: Users can choose between:
   - **Password Authentication**: Traditional email/password login
   - **Magic Link**: Email-based sign-in without password
4. **Signup**: New users can create accounts with username, email, and password
5. **Profile Screen**: After successful authentication, users see their profile
6. **Sign Out**: Users can sign out and return to the login screen

## Authentication Methods

### Password Authentication
- Traditional email/password combination
- Secure and familiar for most users

### Magic Link Authentication
- Passwordless sign-in via email
- Users receive a secure link in their email
- Click the link to automatically sign in
- Great for users who forget passwords or prefer passwordless auth

## Screens

- **Index (`/`)**: Loading screen that redirects based on auth state
- **Login (`/login`)**: Authentication screen with multiple sign-in options
- **Profile (`/profile`)**: User profile display with account information

## Supabase Configuration

The app uses Supabase for authentication. Make sure your Supabase project has:
- Authentication enabled
- Email confirmation settings configured
- Magic link authentication enabled in Auth > Settings
- Proper RLS policies set up
- Email templates configured for magic links

## Dependencies

- React Native with Expo
- Supabase JS client
- React Navigation (Expo Router)
- AsyncStorage for session persistence
- React Query for data management

## File Structure

```
app/
├── _layout.tsx          # Root layout with AuthProvider
├── index.tsx            # Main entry point with auth routing
├── login.tsx            # Login/signup screen with magic link option
└── profile.tsx          # User profile screen
lib/
├── supabase.ts          # Supabase client configuration
└── auth-context.tsx     # Authentication context and hooks
```
