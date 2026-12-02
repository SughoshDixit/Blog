import { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/router";
import { BiTerminal } from "react-icons/bi";
import { HiSun, HiMoon } from "react-icons/hi";
import { CgUserlane } from "react-icons/cg";
import { AiOutlineGoogle } from "react-icons/ai";
import { FiBarChart2, FiSearch, FiHome, FiBookmark, FiUser, FiList, FiTrendingUp, FiX, FiBookOpen } from "react-icons/fi";
import { auth, provider } from "../Firebase/Firebase";
import { signInWithPopup, signOut } from "firebase/auth";
import { IoLogOutOutline } from "react-icons/io5";
import { SiCodefactor } from "react-icons/si";
import { IoMdArrowDropdown } from "react-icons/io";
import Alert from "./Alert";
import SearchModal from "./SearchModal";
import NotificationBell from "./NotificationBell";
import { useDispatch } from "react-redux";

function Navbar({ topics }) {
  const [isMounted, setIsMounted] = useState(false);
  const [isLogin, setLogin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, setTheme } = useTheme();
  const [viewAlert, setViewAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();

  // Scroll-aware compact navbar
  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 40);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // Close sidebar on route change (fixes mobile issue)
  useEffect(() => {
    setSidebarOpen(false);
  }, [router.asPath]);

  const isActive = (href) => router.pathname === href;

  useEffect(() => {
    setIsMounted(true);
    const user = JSON.parse(localStorage.getItem("user"));

    if (user) {
      dispatch({ type: "STORE_USER", payload: user });
      setLogin(true);
      setIsAdmin(user.email === "sughoshpdixit@gmail.com");
    }
  }, []);

  // Add body class when sidebar is open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
    
    return () => {
      document.body.classList.remove('sidebar-open');
    };
  }, [sidebarOpen]);

  // Keyboard shortcut for search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    if (isMounted) {
      setTheme(theme === "light" ? "dark" : "light");
    }
  };
  const handelSignOut = () => {
    signOut(auth)
      .then((res) => {
        setLogin(false);
        localStorage.removeItem("user");
        dispatch({ type: "REMOVE_USER" });
        setViewAlert(true);
        setAlertMessage("Hope to see you again !!");
        setTimeout(() => {
          setViewAlert(false);
        }, 2000);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const handelSignIn = () => {
    signInWithPopup(auth, provider)
      .then((res) => {
        const userObj = {
          name: res.user.displayName,
          photo: res.user.photoURL,
          token: res.user.accessToken,
          uid: res.user.uid,
          email: res.user.email,
        };

        localStorage.setItem("user", JSON.stringify(userObj));
        dispatch({ type: "STORE_USER", payload: userObj });
        setIsAdmin(userObj.email === "sughoshpdixit@gmail.com");

        // best-effort upsert user to backend
        fetch('/api/users/upsert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userObj),
        }).catch(() => {});

        setLogin(true);
        setViewAlert(true);
        setAlertMessage(`Hello ${res.user.displayName}`);
        setTimeout(() => {
          setViewAlert(false);
        }, 2000);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <>
      <Alert show={viewAlert} type="success" message={alertMessage} />
      
      {/* Desktop Navigation */}
      <header className={`fixed top-0 left-0 right-0 z-50 bg-[#FAF8F6]/90 dark:bg-[#201E1C]/90 border-b border-[#E0DDD9] dark:border-[#3D3A36] backdrop-blur-xl desktop-nav transition-all duration-300 ${scrolled ? "navbar-compact py-0" : "py-0"}`}>
        <div className="flex items-center justify-between gap-2 px-4 py-3 max-w-full">
          {/* Left side - Menu and Logo */}
          <div className="flex items-center space-x-3 shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Open navigation menu"
              className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white cursor-pointer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <Link href="/">
              <a className="flex items-center space-x-2.5 text-gray-900 hover:text-gray-600 dark:text-white dark:hover:text-gray-300 transition-colors whitespace-nowrap">
                <div className="w-9 h-9 rounded-full bg-redwood-500 text-white dark:bg-redwood-400 dark:text-white flex items-center justify-center font-bold text-sm tracking-tight shrink-0">
                  SD
                </div>
                <span className="text-lg xl:text-xl font-bold tracking-tight" style={{fontFamily: 'Charter, Georgia, serif'}}>Sughosh Dixit</span>
              </a>
            </Link>
          </div>

          {/* Center - Search */}
          <div className="flex-1 min-w-0 max-w-xs lg:max-w-sm xl:max-w-md mx-2 lg:mx-6 desktop-search">
            <div className="relative">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search articles"
                className="w-full flex items-center justify-between px-3.5 py-2 bg-white/80 dark:bg-[#2C2A27] rounded-full text-[#6E6B68] dark:text-[#B8B4B0] hover:bg-white dark:hover:bg-[#3D3A36] transition-colors border border-[#E0DDD9] dark:border-[#3D3A36] shadow-sm cursor-pointer"
                title="Search articles (Ctrl+K)"
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <FiSearch className="w-4 h-4 shrink-0" />
                  <span className="text-sm truncate">Search</span>
                </div>
                <kbd className="hidden lg:inline-flex items-center px-2 py-0.5 text-xs font-medium text-gray-500 bg-gray-200 dark:bg-gray-700 dark:text-gray-400 rounded shrink-0">
                  ⌘K
                </kbd>
              </button>
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center space-x-3 xl:space-x-4 shrink-0">
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-5 text-sm text-[#6E6B68] dark:text-[#F5F4F2] whitespace-nowrap">
              <Link href="/start-here">
                <a className={`hover:text-[#C74634] transition-colors relative ${isActive("/start-here") ? "nav-link-active" : ""}`}>Start Here</a>
              </Link>
              <Link href="/bookshelf">
                <a className={`hover:text-[#C74634] transition-colors relative ${isActive("/bookshelf") ? "nav-link-active" : ""}`}>Bookshelf</a>
              </Link>
              <Link href="/projects">
                <a className={`hover:text-[#C74634] transition-colors relative ${isActive("/projects") ? "nav-link-active" : ""}`}>Portfolio</a>
              </Link>
              <Link href="/about">
                <a className={`hover:text-[#C74634] transition-colors relative ${isActive("/about") ? "nav-link-active" : ""}`}>About</a>
              </Link>
              <Link href="/consulting">
                <a className={`hidden xl:inline hover:text-[#C74634] transition-colors relative ${isActive("/consulting") ? "nav-link-active" : ""}`}>Consulting</a>
              </Link>
              {isAdmin && (
                <Link href="/dashboard">
                  <a className={`hover:text-[#C74634] transition-colors relative ${isActive("/dashboard") ? "nav-link-active" : ""}`}>Dashboard</a>
                </Link>
              )}
            </div>
            <NotificationBell />
            <button
              type="button"
              className="p-2 text-[#6E6B68] hover:text-gray-900 dark:text-[#B8B4B0] dark:hover:text-white transition-colors cursor-pointer"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={isMounted && theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isMounted && theme === "dark" ? (
                <HiSun className="text-xl" />
              ) : (
                <HiMoon className="text-xl" />
              )}
            </button>

            {isLogin ? (
              <div className="flex items-center space-x-2 whitespace-nowrap">
                <img 
                  src="/about.jpeg" 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full shrink-0"
                />
                <button
                  type="button"
                  className="medium-button-outline text-sm whitespace-nowrap"
                  onClick={handelSignOut}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button 
                type="button"
                className="medium-button text-sm whitespace-nowrap"
                onClick={handelSignIn}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <header className={`fixed top-0 left-0 right-0 z-50 bg-[#FAF8F6]/95 dark:bg-[#201E1C]/90 border-b border-[#E0DDD9] dark:border-[#3D3A36] backdrop-blur-xl mobile-nav transition-all duration-300 ${scrolled ? "navbar-compact" : ""}`}>
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          {/* Left side - Menu and Logo */}
          <div className="flex items-center space-x-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Open navigation menu"
              className="p-1.5 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white shrink-0"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <Link href="/">
              <a className="flex items-center space-x-2 text-gray-900 hover:text-gray-600 dark:text-white dark:hover:text-gray-300 transition-colors whitespace-nowrap min-w-0">
                <div className="w-7 h-7 rounded-full bg-redwood-500 text-white dark:bg-redwood-400 dark:text-white flex items-center justify-center text-xs font-bold tracking-tight shrink-0">
                  SD
                </div>
                <span className="text-base font-bold truncate" style={{fontFamily: 'Charter, Georgia, serif'}}>Sughosh Dixit</span>
              </a>
            </Link>
          </div>

          {/* Right side - Search and Actions */}
          <div className="flex items-center space-x-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-1.5 text-gray-600 hover:text-gray-900 dark:text-[#F5F4F2] dark:hover:text-white transition-colors mobile-search"
              aria-label="Search articles"
              title="Search articles"
            >
              <FiSearch className="w-5 h-5" />
            </button>

            <button
              type="button"
              className="p-1.5 text-gray-600 hover:text-gray-900 dark:text-[#B8B4B0] dark:hover:text-white transition-colors"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={isMounted && theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isMounted && theme === "dark" ? (
                <HiSun className="text-lg" />
              ) : (
                <HiMoon className="text-lg" />
              )}
            </button>

            {isLogin ? (
              <div className="flex items-center space-x-1.5 whitespace-nowrap">
                <img 
                  src="/about.jpeg" 
                  alt="Profile" 
                  className="w-7 h-7 rounded-full shrink-0"
                />
                <button
                  type="button"
                  className="medium-button-outline text-xs px-2.5 py-1 whitespace-nowrap"
                  onClick={handelSignOut}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button 
                type="button"
                className="medium-button text-xs px-2.5 py-1 whitespace-nowrap"
                onClick={handelSignIn}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <div className={`fixed left-0 top-0 h-full w-80 mobile-sidebar bg-[#FAF8F6] dark:bg-[#201E1C] border-r border-[#E0DDD9] dark:border-[#3D3A36] z-50 overflow-y-auto transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6">
          {/* Close button */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#161513] dark:text-[#F5F4F2]" style={{fontFamily: 'Charter, Georgia, serif'}}>Navigation</h2>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="p-2 text-[#6E6B68] hover:text-[#161513] dark:text-[#B8B4B0] dark:hover:text-white cursor-pointer"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Main Navigation */}
          <nav className="space-y-1.5 mb-8 text-sm">
            <Link href="/">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiHome className="w-4 h-4 text-[#C74634]" />
                <span>Home</span>
              </a>
            </Link>

            <Link href="/start-here">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiList className="w-4 h-4 text-[#C74634]" />
                <span>Start Here</span>
              </a>
            </Link>

            <Link href="/bookshelf">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiBookOpen className="w-4 h-4 text-[#C74634]" />
                <span>Bookshelf</span>
              </a>
            </Link>

            <Link href="/projects">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiBarChart2 className="w-4 h-4" />
                <span>Portfolio</span>
              </a>
            </Link>

            <Link href="/garden">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiBookOpen className="w-4 h-4" />
                <span>Digital Garden</span>
              </a>
            </Link>

            <Link href="/consulting">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiUser className="w-4 h-4" />
                <span>Consulting</span>
              </a>
            </Link>
            
            <Link href="/saved">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiBookmark className="w-4 h-4" />
                <span>Saved Posts</span>
              </a>
            </Link>
            
            <Link href="/about">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiUser className="w-4 h-4" />
                <span>About</span>
              </a>
            </Link>
            
            <Link href="/key">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiList className="w-4 h-4" />
                <span>Key Terms</span>
              </a>
            </Link>
            
            <Link href="/dashboard">
              <a className="flex items-center space-x-3 px-3 py-2 text-[#161513] dark:text-[#F5F4F2] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                <FiTrendingUp className="w-4 h-4" />
                <span>Dashboard</span>
                {isAdmin && (
                  <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200">Admin</span>
                )}
              </a>
            </Link>
          </nav>

          {/* Topics Section */}
          <div className="mb-8">
            <h3 className="text-xs font-semibold text-[#6E6B68] dark:text-[#B8B4B0] uppercase tracking-wider mb-3">Topics</h3>
            <div className="space-y-1 text-sm">
              {topics.map((topic) => (
                <Link href={`/topic/${topic}`} key={topic}>
                  <a className="block px-3 py-2 text-[#4f4636] dark:text-[#B8B4B0] hover:text-[#C74634] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors">
                    {topic}
                  </a>
                </Link>
              ))}
            </div>
          </div>

          {/* External links */}
          <div>
            <h3 className="text-xs font-semibold text-[#6E6B68] dark:text-[#B8B4B0] uppercase tracking-wider mb-3">Connect</h3>
            <div className="space-y-1 text-sm">
              <a
                href="https://github.com/SughoshDixit"
                target="_blank"
                rel="noopener noreferrer"
                className="block px-3 py-2 text-[#4f4636] dark:text-[#B8B4B0] hover:text-[#C74634] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://www.youtube.com/@sughoshdixit"
                target="_blank"
                rel="noopener noreferrer"
                className="block px-3 py-2 text-[#4f4636] dark:text-[#B8B4B0] hover:text-[#C74634] hover:bg-white dark:hover:bg-[#2C2A27] rounded-lg transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        topics={topics}
      />
    </>
  );
}

export default Navbar;
