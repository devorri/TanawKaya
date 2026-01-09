import { decode } from 'base64-arraybuffer';
// Fixed: Using the legacy import to resolve the SDK deprecation warning
import * as FileSystem from 'expo-file-system/legacy';
import { supabase } from './supabase';

// 1. Define the shape of UserData for TypeScript
interface UserData {
  username: string;
  nickname: string;
  avatarUri: string | null;
  disabilities: string[];
  birthday: string; // Expected format: YYYY-MM-DD
}

export const signUpUser = async (email: string, password: string, userData: UserData) => {
  // 2. Create Auth User in Supabase internal auth.users
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError) throw authError;
  const userId = authData.user?.id;

  if (!userId) throw new Error("User creation failed.");

  let avatarUrl = '';

  // 3. Handle Avatar Upload to Storage
  if (userData.avatarUri && userId) {
    const fileName = `${userId}/avatar.jpg`;
    
    // Read image file as base64 using the legacy FileSystem API
    const base64 = await FileSystem.readAsStringAsync(userData.avatarUri, {
      encoding: 'base64', 
    });

    // Upload to 'avatars' bucket
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, decode(base64), { 
        contentType: 'image/jpeg', 
        upsert: true 
      });

    if (!uploadError) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      avatarUrl = data.publicUrl;
    }
  }

  // 4. Create Profile Entry in public.profiles
  // We map all fields including birthday and the plain-text password for your schema
  const { error: profileError } = await supabase.from('profiles').insert([
    {
      id: userId,
      email: email,
      username: userData.username,
      nickname: userData.nickname,
      avatar_url: avatarUrl,
      disability_type: userData.disabilities,
      birthday: userData.birthday,    
      password_text: password,        
      role: 'visitor',
    },
  ]);

  if (profileError) {
    throw profileError;
  }

  return authData;
};

/**
 * Sign In Function
 */
export const signInUser = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

/**
 * Sign Out Function
 */
export const signOutUser = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};