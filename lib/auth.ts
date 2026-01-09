import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system';
import { supabase } from './supabase';

// 1. Define the shape of UserData for TypeScript
interface UserData {
  username: string;
  nickname: string;
  avatarUri: string | null;
  disabilities: string[];
}

export const signUpUser = async (email: string, password: string, userData: UserData) => {
  // 2. Create Auth User
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError) throw authError;
  const userId = authData.user?.id;

  let avatarUrl = '';

  // 3. Handle Avatar Upload
  if (userData.avatarUri && userId) {
    const fileName = `${userId}/avatar.jpg`;
    
    // Fixed: Using the string 'base64' directly instead of EncodingType
    const base64 = await FileSystem.readAsStringAsync(userData.avatarUri, {
      encoding: 'base64', 
    });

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

  // 4. Create Profile Entry
  const { error: profileError } = await supabase.from('profiles').insert([
    {
      id: userId,
      username: userData.username,
      nickname: userData.nickname,
      avatar_url: avatarUrl,
      disability_type: userData.disabilities,
      role: 'visitor',
    },
  ]);

  if (profileError) throw profileError;
  return authData;
};