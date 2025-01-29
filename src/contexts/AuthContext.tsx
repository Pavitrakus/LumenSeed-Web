// Authentication Context - Google Sign-In & Guest Mode
import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User } from 'firebase/auth';
import {
    signInWithPopup,
    signInAnonymously,
    signOut as firebaseSignOut,
    onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isGuest: boolean;
    signInWithGoogle: () => Promise<void>;
    signInAsGuest: () => Promise<void>;
    signOut: () => Promise<void>;
    userName: string;
    setUserName: (name: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('Guest');

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            if (user) {
                setUserName(user.displayName || (user.isAnonymous ? 'Guest' : 'User'));
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        try {
            setLoading(true);
            const result = await signInWithPopup(auth, googleProvider);
            setUserName(result.user.displayName || 'User');
        } catch (error) {
            console.error('Google sign-in error:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const signInAsGuest = async () => {
        try {
            setLoading(true);
            await signInAnonymously(auth);
            setUserName('Guest');
        } catch (error) {
            console.error('Guest sign-in error:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
            setUserName('Guest');
        } catch (error) {
            console.error('Sign out error:', error);
            throw error;
        }
    };

    const isGuest = user?.isAnonymous ?? false;

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            isGuest,
            signInWithGoogle,
            signInAsGuest,
            signOut,
            userName,
            setUserName
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
// updated render
// updated state
// updated parser
// updated query
// updated schema
// updated model
// updated dispatcher
// updated resolver
// updated function
// updated component
// updated binding
// updated variable
