import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import {
  doCreateUserWithEmailAndPassword,
  doSignInWithEmailAndPassword,
  doSignInWithGoogle,
  doSignUpWithGoogle,
  getUserProfile,
  setUserProfile,
  doSignOut,
} from '../components/firebase/auth';

const isOfflineError = (err: any) => {
  const code = err?.code || '';
  const message = String(err?.message || '').toLowerCase();
  return code === 'unavailable' || code === 'auth/network-request-failed' || message.includes('offline') || message.includes('failed to get document');
};

const getFriendlyError = (err: any): string => {
  const code = err?.code || '';
  const message = String(err?.message || '').toLowerCase();
  if (code === 'auth/email-already-in-use') return 'This email is already registered. Please Sign In.';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return 'Invalid email or password.';
  if (code === 'auth/profile-not-found') return 'No profile found for this Google account. Please sign up first.';
  if (isOfflineError(err)) return "You're offline. Please check your connection and try again.";
  return `Firebase: ${err?.message || 'Request failed'}`;
};

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useUser();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'citizen' as 'citizen' | 'authority' | 'professional',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const navigateByRole = (role?: string | null) => {
    switch (role) {
      case 'authority':
        navigate('/authority-dashboard');
        break;
      case 'professional':
        navigate('/professional-dashboard');
        break;
      default:
        navigate('/citizen-dashboard');
        break;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      if (isLogin) {
        // Email/password SIGN IN
        const cred = await doSignInWithEmailAndPassword(formData.email, formData.password);
        const uid = cred.user.uid;
        let profile: any = null;
        try {
          profile = await getUserProfile(uid);
        } catch (pfErr: any) {
          if (isOfflineError(pfErr)) {
            profile = {
              uid,
              email: cred.user.email || '',
              displayName: cred.user.displayName || cred.user.email || 'User',
              role: 'citizen',
            } as any;
          } else {
            await doSignOut();
            setError(getFriendlyError(pfErr));
            return;
          }
        }
        if (!profile) {
          await doSignOut();
          setError('No profile found. Please sign up first.');
          return;
        }
        // Populate UI context
        login({ id: uid, name: profile.displayName || profile.email || 'User', email: profile.email || '', role: (profile.role || 'citizen') });
        navigateByRole(profile.role);
      } else {
        // Email/password SIGN UP
        const cred = await doCreateUserWithEmailAndPassword(formData.email, formData.password);
        const uid = cred.user.uid;
        try {
          await setUserProfile(uid, {
            uid,
            email: formData.email,
            displayName: formData.name,
            role: formData.role,
          });
        } catch (pfErr: any) {
          if (!isOfflineError(pfErr)) throw pfErr;
        }
        // Populate UI context
        login({ id: uid, name: formData.name || formData.email, email: formData.email, role: formData.role });
        navigateByRole(formData.role);
      }
    } catch (err: any) {
      setError(getFriendlyError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
    const result = await doSignInWithGoogle();
    const uid = result.user.uid;
    let profile: any = null;
    try {
    profile = await getUserProfile(uid);
    } catch (pfErr: any) {
    if (isOfflineError(pfErr)) {
    const u = result.user;
    profile = {
    uid,
    email: u.email || '',
    displayName: u.displayName || u.email || 'User',
    role: 'citizen',
    } as any;
    } else {
    await doSignOut();
    setError(getFriendlyError(pfErr));
    return;
    }
    }
    if (!profile) {
    await doSignOut();
    setError('No profile found for this Google account. Please sign up first.');
    return;
    }
    login({ id: uid, name: profile.displayName || profile.email || 'User', email: profile.email || '', role: (profile.role || 'citizen') });
    navigateByRole(profile.role);
    } catch (err: any) {
    setError(getFriendlyError(err));
    } finally {
    setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const result = await doSignUpWithGoogle();
      const uid = result.user.uid;
      // Merge role/name; don't overwrite if already present
      try {
        await setUserProfile(uid, {
          uid,
          email: result.user.email || formData.email,
          displayName: formData.name || result.user.displayName || result.user.email || 'User',
          role: formData.role,
        });
      } catch (pfErr: any) {
        if (!isOfflineError(pfErr)) throw pfErr;
      }
      let profile: any = null;
      try {
        profile = await getUserProfile(uid);
      } catch (pfErr: any) {
        if (!isOfflineError(pfErr)) throw pfErr;
      }
      if (!profile) {
        profile = {
          uid,
          email: result.user.email || formData.email,
          displayName: formData.name || result.user.displayName || result.user.email || 'User',
          role: formData.role,
        } as any;
      }
      login({ id: uid, name: profile?.displayName || 'User', email: profile?.email || '', role: (profile?.role || 'citizen') });
      navigateByRole(profile?.role);
    } catch (err: any) {
      // Only sign out for non-offline errors
      if (!isOfflineError(err)) {
        await doSignOut();
      }
      setError(getFriendlyError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white bg-opacity-10 rounded-full"
            style={{
              width: Math.random() * 300 + 100 + 'px',
              height: Math.random() * 300 + 100 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
            }}
            animate={{
              x: [0, Math.random() * 100 - 50],
              y: [0, Math.random() * 100 - 50],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        ))}
      </div>

      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-2xl p-8 backdrop-blur-sm relative z-10"
        >
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8"
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-600 to-green-500 rounded-full flex items-center justify-center mb-4"
            >
              <UserIcon className="w-8 h-8 text-white" />
            </motion.div>
            <h2 className="text-3xl font-bold text-gray-800">{isLogin ? 'Welcome Back' : 'Join CityConnect'}</h2>
            <p className="text-gray-600 mt-2">{isLogin ? 'Sign in to your account' : 'Create your account to get started'}</p>
          </motion.div>

          {/* Form */}
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence>
              {!isLogin && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="relative">
                  <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    required={!isLogin}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                required
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-300"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </motion.div>

            {!isLogin && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
                <label className="block text-sm font-medium text-gray-700 mb-2">I am a:</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                >
                  <option value="citizen">Citizen</option>
                  <option value="professional">Professional</option>
                  <option value="authority">City Authority</option>
                </select>
              </motion.div>
            )}

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ delay: 0.7 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>

            <button
              type="button"
              onClick={isLogin ? handleGoogleSignIn : handleGoogleSignUp}
              disabled={isLoading}
              className="w-full mt-2 bg-white border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLogin ? 'Continue with Google' : 'Sign up with Google'}
            </button>
          </motion.form>

          {/* Toggle */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-6 text-center">
            <p className="text-gray-600">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-300"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </motion.button>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
