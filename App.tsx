import React, { useState, useEffect, useRef } from 'react';
import { Video, AppView, UserAccount } from './types';
import { 
  getAllVideos,
  getSessionUser, 
  setSessionUser, 
  authenticate,
  registerUser
} from './services/storageService';
import VideoCard from './components/VideoCard';
import { LogOut, Video as VideoIcon, Loader2, User, ArrowRight, ShieldCheck, Phone, CheckCircle } from 'lucide-react';

// --- Icons SVG cho Mạng xã hội ---
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const TiktokIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="#000000" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

type SocialProvider = 'Google' | 'Facebook' | 'TikTok';

// Đường dẫn file HTML popup tách riêng để dễ sửa
const SOCIAL_POPUP_PATHS: Record<SocialProvider, string> = {
  Google: '/others_platform/google_login/index.html',
  Facebook: '/others_platform/facebook_login/index.html',
  TikTok: '/others_platform/tiktok_login/index.html',
};

const App: React.FC = () => {
  // State
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  // Removed searchQuery state
  const [loading, setLoading] = useState(false);
  
  // Auth Form State
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState('');
  const [socialProvider, setSocialProvider] = useState<SocialProvider | null>(null);
  const socialFrameRef = useRef<HTMLIFrameElement | null>(null);
  const messageHandlerRef = useRef<((event: MessageEvent) => void) | null>(null);

  // Initialization
  useEffect(() => {
    // Luôn load video khi vào trang, bất kể đã login hay chưa
    loadVideos();
    
    // Check session
    const sessionUser = getSessionUser();
    if (sessionUser) {
      setCurrentUser(sessionUser);
    }
  }, []);

  // Listen for messages from social login iframes
  useEffect(() => {
    messageHandlerRef.current = (event: MessageEvent) => {
      if (event.data && typeof event.data === 'object' && event.data.type === 'closeSocialLogin') {
        setSocialProvider(null);
        return;
      }
      
      // Handle social login success
      if (event.data && typeof event.data === 'object' && event.data.type === 'socialLoginSuccess') {
        const userData = event.data.user;
        if (userData) {
          setSessionUser(userData);
          setCurrentUser(userData);
          setView(AppView.DASHBOARD);
          setSocialProvider(null);
        }
      }
    };
    
    const handler = (event: MessageEvent) => {
      if (messageHandlerRef.current) {
        messageHandlerRef.current(event);
      }
    };
    
    window.addEventListener('message', handler, false);
    
    return () => {
      window.removeEventListener('message', handler, false);
    };
  }, []);

  // Disable scroll when not logged in on dashboard
  useEffect(() => {
    if (view === AppView.DASHBOARD && !currentUser) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [view, currentUser]);

  const loadVideos = async () => {
    setLoading(true);
    const allVideos = await getAllVideos();
    setVideos(allVideos);
    setLoading(false);
  };

  // Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setAuthError('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }

    setAuthLoading(true);
    const user = await authenticate(username, password);
    setAuthLoading(false);

    if (user) {
      setSessionUser(user);
      setCurrentUser(user);
      setView(AppView.DASHBOARD); // Quay về dashboard full quyền
      setAuthError('');
      resetForm();
    } else {
      setAuthError('Tên đăng nhập hoặc mật khẩu không đúng.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || !fullName || !phoneNumber) {
      setAuthError('Vui lòng điền đầy đủ thông tin cá nhân.');
      return;
    }

    setAuthLoading(true);
    const result = await registerUser({ username, password, fullName, phoneNumber });
    setAuthLoading(false);

    if (result.success) {
      setAuthError('');
      // Thông báo rõ ràng theo yêu cầu
      setRegisterSuccess('Đã đăng ký thành công! Đang chuyển hướng về trang đăng nhập...');
      
      // Chờ 2 giây để người dùng đọc thông báo rồi chuyển về trang đăng nhập
      setTimeout(() => {
        setRegisterSuccess('');
        setView(AppView.LOGIN);
        resetForm();
      }, 2000);
    } else {
      setAuthError(result.message || 'Đăng ký thất bại.');
    }
  };

  // Hàm xử lý đăng nhập mạng xã hội (Mockup)
  const handleSocialLogin = (provider: SocialProvider) => {
    // Không mở popup, chỉ hiển thị khung HTML ở giữa trang bằng overlay iframe
    setSocialProvider(provider);
  };

  // Căn iframe theo kích thước thật của trang con để không xuất hiện scrollbar
  const handleSocialFrameLoad = () => {
    const iframe = socialFrameRef.current;
    if (!iframe || !iframe.contentWindow) return;
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    if (!doc || !doc.body) return;
    const body = doc.body;
    const width = body.scrollWidth;
    const height = body.scrollHeight;
    const maxWidth = Math.max(320, Math.min(width, window.innerWidth - 32));
    const viewportHeight = window.innerHeight - 32;
    const fitHeight =
      height <= viewportHeight ? Math.max(500, height) : viewportHeight;
    iframe.style.width = `${maxWidth}px`;
    iframe.style.height = `${fitHeight}px`;
    // Cho phép scroll nội bộ nếu cao hơn viewport
    body.style.overflow = height > viewportHeight ? 'auto' : 'hidden';
  };

  const handleLogout = () => {
    setSessionUser(null);
    setCurrentUser(null);
    // Không chuyển view về login mà vẫn ở dashboard (chế độ khách)
    setView(AppView.DASHBOARD);
  };

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setFullName('');
    setPhoneNumber('');
    setAuthError('');
  };

  // Login/Register Screen
  if (view === AppView.LOGIN || view === AppView.REGISTER) {
    const isLogin = view === AppView.LOGIN;

    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50 p-4 font-sans">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-sky-100 transition-all duration-300">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-sky-500 p-3 rounded-xl mb-4 shadow-lg shadow-sky-200">
              <VideoIcon size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{isLogin ? 'Đăng Nhập' : 'Đăng Ký Tài Khoản'}</h1>
            <p className="text-gray-500 mt-2 text-sm text-center">
              {isLogin ? 'Chào mừng bạn quay trở lại!' : 'Nhập thông tin cá nhân để tạo tài khoản mới.'}
            </p>
          </div>

          {/* Hiển thị thông báo đăng ký thành công */}
          {registerSuccess ? (
            <div className="py-8 flex flex-col items-center text-center animate-in fade-in duration-300">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600">
                <CheckCircle size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Đăng Ký Thành Công!</h3>
              <p className="text-green-600 font-medium">{registerSuccess}</p>
            </div>
          ) : (
            <>
              <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
                {!isLogin && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase">Họ và Tên</label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                          placeholder="Nguyễn Văn A"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase">Số Điện Thoại</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                          type="text"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                          placeholder="0912..."
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase">Tên đăng nhập</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                    placeholder="username"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase">Mật khẩu</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                    placeholder="••••••"
                  />
                </div>
                
                {authError && <p className="text-red-500 text-sm text-center font-medium bg-red-50 p-2 rounded">{authError}</p>}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-sky-500/30 transition-all duration-200 mt-2 flex justify-center items-center gap-2"
                >
                  {authLoading ? <Loader2 className="animate-spin" /> : (isLogin ? 'Đăng Nhập' : 'Đăng Ký')}
                  {!authLoading && <ArrowRight size={18} />}
                </button>
              </form>

              {/* Social Login Section */}
              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Hoặc tiếp tục với</span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <button 
                    onClick={() => handleSocialLogin('Google')}
                    className="flex justify-center items-center py-2.5 px-4 border border-gray-300 rounded-lg shadow-sm bg-white hover:bg-gray-50 transition-colors"
                  >
                    <GoogleIcon />
                  </button>
                  <button 
                    onClick={() => handleSocialLogin('Facebook')}
                    className="flex justify-center items-center py-2.5 px-4 border border-gray-300 rounded-lg shadow-sm bg-white hover:bg-gray-50 transition-colors"
                  >
                    <FacebookIcon />
                  </button>
                  <button 
                    onClick={() => handleSocialLogin('TikTok')}
                    className="flex justify-center items-center py-2.5 px-4 border border-gray-300 rounded-lg shadow-sm bg-white hover:bg-gray-50 transition-colors"
                  >
                    <TiktokIcon />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Overlay hiển thị trang giả lập đăng nhập mạng xã hội */}
          {socialProvider && (
            <>
              <style>{`
                @media screen and (max-width: 480px) {
                  .social-login-overlay {
                    background-color: #ffffff !important;
                  }
                  .social-login-iframe {
                    width: 100vw !important;
                    height: 100vh !important;
                    max-width: 100vw !important;
                    max-height: 100vh !important;
                    position: fixed !important;
                    top: 0 !important;
                    left: 0 !important;
                    right: 0 !important;
                    bottom: 0 !important;
                  }
                }
              `}</style>
              <div 
                className="fixed inset-0 z-50 flex items-center justify-center social-login-overlay"
                style={{
                  width: '100vw',
                  height: '100vh',
                  top: 0,
                  left: 0,
                }}
              >
                <iframe
                  ref={socialFrameRef}
                  src={SOCIAL_POPUP_PATHS[socialProvider]}
                  className="border-0 social-login-iframe"
                  onLoad={handleSocialFrameLoad}
                  style={{
                    width: '100vw',
                    height: '100vh',
                    overflow: 'auto',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                  }}
                  title={`Đăng nhập với ${socialProvider}`}
                />
              </div>
            </>
          )}

          <div className="mt-6 text-center text-sm relative z-10">
            {!registerSuccess && (
              <>
                {isLogin ? (
                  <p className="text-gray-600">
                    Chưa có tài khoản?{' '}
                    <button onClick={() => { setView(AppView.REGISTER); resetForm(); }} className="text-sky-600 font-semibold hover:underline">
                      Đăng ký ngay
                    </button>
                  </p>
                ) : (
                  <p className="text-gray-600">
                    Đã có tài khoản?{' '}
                    <button onClick={() => { setView(AppView.LOGIN); resetForm(); }} className="text-sky-600 font-semibold hover:underline">
                      Đăng nhập
                    </button>
                  </p>
                )}
              </>
            )}
            
            <button onClick={() => setView(AppView.DASHBOARD)} className="block w-full mt-4 text-xs text-gray-400 hover:text-gray-600">
              Quay lại trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard View
  return (
    <div className={`min-h-screen bg-sky-50/50 text-gray-900 flex flex-col font-sans relative ${!currentUser ? 'overflow-hidden h-screen' : ''}`}>
      {/* Navbar - Blue Theme */}
      <nav className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-sky-100 shadow-sm">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-sky-500">
              <VideoIcon size={28} />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-gray-800 leading-none">Video dân chủ</span>
            </div>
          </div>

          {/* Search bar removed */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-6 relative">
          </div>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-sm font-semibold text-gray-700">{currentUser.fullName}</span>
                  <span className="text-xs text-gray-500">{currentUser.username}</span>
                </div>
                <div className="bg-sky-100 p-2 rounded-full text-sky-600">
                  <User size={20} />
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                  title="Đăng xuất"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setView(AppView.LOGIN)}
                  className="px-4 py-2 text-sm font-semibold text-sky-600 hover:bg-sky-50 rounded-full transition-colors"
                >
                  Đăng Nhập
                </button>
                <button
                  onClick={() => setView(AppView.REGISTER)}
                  className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 hover:bg-sky-600 rounded-full shadow-md transition-colors"
                >
                  Đăng Ký
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className={`flex-1 container mx-auto px-4 md:px-6 py-6 pb-32 relative`}>
        {loading ? (
          <div className="flex justify-center mt-20">
            <Loader2 size={40} className="animate-spin text-sky-500" />
          </div>
        ) : videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-gray-400 mt-10 border-2 border-dashed border-gray-200 rounded-2xl bg-white">
            <VideoIcon size={48} className="mb-3 opacity-20" />
            <p className="text-lg font-medium text-gray-500">Danh sách trống</p>
          </div>
        ) : (
          /* Đã sửa: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 (Bỏ xl:grid-cols-4 để max là 3 video/hàng) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(currentUser ? videos : videos.slice(0, 6)).map((video) => (
              <VideoCard
                key={video.id}
                video={video}
              />
            ))}
          </div>
        )}
      </main>

      {/* Overlay che mờ nếu chưa đăng nhập */}
      {!currentUser && (
        <div className="fixed bottom-0 left-0 right-0 h-[60vh] bg-gradient-to-t from-white/60 via-white/40 to-transparent z-20 flex flex-col items-center justify-end pb-12 pointer-events-auto">
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-2xl border border-sky-100 flex flex-col items-center text-center max-w-sm mx-4 transform translate-y-[-20px]">
            <ShieldCheck size={40} className="text-sky-500 mb-3" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Nội dung bị giới hạn</h3>
            <p className="text-gray-500 mb-4 text-sm">
              Vui lòng đăng nhập để xem toàn bộ kho video chất lượng cao của chúng tôi.
            </p>
            <button 
              onClick={() => setView(AppView.LOGIN)}
              className="group flex items-center gap-2 text-sky-600 font-bold text-lg hover:text-sky-700 transition-colors border-b-2 border-sky-600 hover:border-sky-700 pb-0.5"
            >
              Đăng nhập ngay
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <p className="mt-4 text-xs text-gray-400">
              Chưa có tài khoản? <button onClick={() => setView(AppView.REGISTER)} className="text-sky-600 hover:underline">Đăng ký</button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;