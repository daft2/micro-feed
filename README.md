# Micro-Feed 

A real-time social media feed built with React Native, Expo, and Supabase. Features include user authentication, post creation, real-time updates, and a modern UI with theme support.

## 🚀 Features

- **Authentication**: Emali & Password and Magic link login with Supabase Auth
- **Real-time Posts**: Create, read, delete posts with instant updates
- **Like System**: Like/unlike posts with optimistic UI updates
- **Search & Filtering**: Global feed with "All Posts" vs "My Posts" toggle
- **Theme System**: Light/dark mode with system preference support
- **Modern UI**: Clean, responsive design inspired by modern social platforms
- **Performance**: Optimized with React Query, memoization, and efficient rendering

## 🛠️ Tech Stack

- **Frontend**: React Native + Expo
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Query (TanStack Query) + React Context
- **Backend**: Supabase (PostgreSQL + Real-time + Auth)
- **Styling**: StyleSheet + Design Tokens
- **Icons**: Remix Icons
- **Type Safety**: TypeScript

## 📋 Prerequisites

- Node.js 18+ 
- Expo CLI (`npm install -g @expo/cli`)
- Supabase account
- iOS Simulator (macOS) or Android Emulator

## ⚙️ Setup & Environment

### 1. Clone & Install

```bash
git clone <repository-url>
cd micro-feed
npm install
```

### 2. Supabase Setup

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Note your project URL and anon key

2. **Environment Variables**
   Create `.env` file in project root:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_API_KEY=your_supabase_anon_key
   ```

3. **Database Schema**
   Run this SQL in your Supabase SQL editor:

   ```sql
   -- Enable UUID extension
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

   -- Profiles table
   CREATE TABLE IF NOT EXISTS profiles (
     id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
     username TEXT UNIQUE NOT NULL,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );

   -- Posts table
   CREATE TABLE IF NOT EXISTS posts (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
     content TEXT NOT NULL CHECK (char_length(content) <= 280),
     created_at TIMESTAMPTZ DEFAULT NOW(),
     updated_at TIMESTAMPTZ DEFAULT NOW()
   );

   -- Likes table
   CREATE TABLE IF NOT EXISTS likes (
     post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
     user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
     created_at TIMESTAMPTZ DEFAULT NOW(),
     PRIMARY KEY (post_id, user_id)
   );

   -- Enable Row Level Security
   ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
   ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
   ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

   -- RLS Policies
   CREATE POLICY "read profiles" ON profiles FOR SELECT USING (true);
   CREATE POLICY "upsert self profile" ON profiles
     FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

   CREATE POLICY "read posts" ON posts FOR SELECT USING (true);
   CREATE POLICY "insert own posts" ON posts FOR INSERT WITH CHECK (auth.uid() = author_id);
   CREATE POLICY "update own posts" ON posts FOR UPDATE USING (auth.uid() = author_id);
   CREATE POLICY "delete own posts" ON posts FOR DELETE USING (auth.uid() = id);

   CREATE POLICY "read likes" ON likes FOR SELECT USING (true);
   CREATE POLICY "like" ON likes FOR INSERT WITH CHECK (auth.uid() = user_id);
   CREATE POLICY "unlike" ON likes FOR DELETE USING (auth.uid() = user_id);

   -- Trigger to update updated_at
   CREATE OR REPLACE FUNCTION update_updated_at_column()
   RETURNS TRIGGER AS $$
   BEGIN
     NEW.updated_at = NOW();
     RETURN NEW;
   END;
   $$ language 'plpgsql';

   CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
   ```

4. **Database Functions**
   Create this function for handling new users:

   ```sql
   CREATE OR REPLACE FUNCTION handle_new_user()
   RETURNS TRIGGER AS $$
   BEGIN
     INSERT INTO public.profiles (id, username)
     VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)));
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;

   CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW EXECUTE FUNCTION handle_new_user();
   ```

### 3. Run the App

```bash
npm start
# or
expo start
```

## 🧭 Navigation Choice & Rationale

### **Expo Router vs React Navigation**

**Chosen: Expo Router** ✅

**Why Expo Router:**
- **File-based Routing**: Intuitive, familiar to web developers
- **Expo Integration**: Native to Expo ecosystem, better performance
- **Type Safety**: Built-in TypeScript support for routes
- **Deep Linking**: Excellent magic link support for authentication
- **Test Project**: Perfect for learning modern React Native patterns

**React Navigation Alternative:**
- More mature ecosystem
- Better for complex navigation patterns
- Requires additional setup with Expo

**Project Structure:**
```
app/
├── _layout.tsx          # Root layout with providers
├── index.tsx            # Login screen (unprotected)
├── home/
│   └── index.tsx        # Main feed (protected)
└── profile/
    └── index.tsx        # User profile (protected)
```

## 🏗️ Data Layer Architecture

### **Service Layer** (`lib/services/`)
- **`posts.ts`**: CRUD operations for posts
- **`realtime.ts`**: Supabase real-time subscriptions
- **`supabase.ts`**: Client configuration

### **Hook Layer** (`lib/hooks/`)
- **`usePosts.ts`**: Posts fetching with infinite scroll
- **`useLike.ts`**: Like/unlike mutations
- **`useMutatePost.ts`**: Post creation/deletion
- **`useThemeColors.ts`**: Theme-aware styling

### **Context Layer** (`lib/contexts/`)
- **`AuthContext.tsx`**: User authentication state
- **`ThemeContext.tsx`**: Global theme management
- **`ToastContext.tsx`**: Notification system

### **Data Flow:**
```
UI Component → Hook → Service → Supabase → Cache Update → UI Re-render
```

### **Key Patterns:**
- **Separation of Concerns**: Services handle API, hooks manage state
- **React Query**: Server state management with caching
- **Context**: Global state (auth, theme, toasts)
- **TypeScript**: Full type safety across the stack

## ⚡ Optimistic Strategy & Failure Handling

### **Optimistic Updates**

**What It Is:**
- UI updates immediately when user takes action
- Server request happens in background
- Rollback on failure

**Implementation:**
```typescript
// In useLike.ts
onMutate: async ({ postId, userId }) => {
  // 1. Cancel outgoing requests
  await queryClient.cancelQueries({ queryKey: ["posts"] });
  
  // 2. Snapshot current state
  const previousPosts = queryClient.getQueryData(["posts"]);
  
  // 3. Update cache optimistically
  queryClient.setQueryData(["posts"], updatePostLikes);
  
  // 4. Return context for rollback
  return { previousPosts };
}
```

**Benefits:**
- Instant user feedback
- Better perceived performance
- Smooth user experience

### **Failure Handling**

**Rollback Strategy:**
```typescript
onError: (err, variables, context) => {
  // Show error toast
  showToast(errorMessage, "error");
  
  // Rollback optimistic updates
  if (context?.previousPosts) {
    queryClient.setQueryData(["posts"], context.previousPosts);
  }
}
```

**Error Types Handled:**
- Network failures
- Authentication errors
- Database constraint violations
- Invalid data

**User Experience:**
- Clear error messages
- Automatic rollback
- Graceful degradation

### **Cache Management**

**Query Keys:**
- `["posts"]` - General posts
- `["posts", "all"]` - Global feed
- `["posts", "mine"]` - User's posts
- `["posts", "all", "search"]` - Search results

**Cache Updates:**
- Optimistic updates for immediate feedback
- Background refetch for data consistency
- Smart invalidation for related queries

## 🎨 UI/UX Features

### **Theme System**
- Light/dark mode support
- System preference detection
- Persistent user choice
- Design token architecture

### **Responsive Design**
- Safe area handling
- Adaptive layouts
- Touch-friendly interactions (44px minimum)

### **Accessibility**
- Screen reader support
- Proper touch targets
- Semantic markup
- High contrast support

## 🚀 Performance Optimizations

### **React Query**
- Intelligent caching
- Background updates
- Request deduplication
- Optimistic updates

### **Component Optimization**
- `React.memo` for expensive components
- `useMemo` for computed values
- `useCallback` for stable references
- Efficient list rendering

### **FlatList Optimizations**
- `keyExtractor` for stable keys
- `getItemLayout` for height calculations
- `removeClippedSubviews` for memory
- `maxToRenderPerBatch` control

## ⏰ With 1 More Hour I'd...
- **Notifications**: Push notifications for likes and comments
- **Offline Support**: Better offline state handling and sync
- **Enhanced Animations**: Smooth transitions for like/unlike, post creation, and theme switching
- **Error Boundaries**: Proper error handling for component failures
- **Testing**: Unit tests for hooks and integration tests for critical flows

## 🔧 Development

### **Scripts**
```bash
npm start          # Start Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run in browser
```
---

**Built with ❤️ using modern React Native patterns and Cursor**
