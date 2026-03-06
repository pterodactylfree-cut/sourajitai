import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation
} from 'react-router-dom';
import './App.css';
import {
  BsFillChatRightDotsFill
} from 'react-icons/bs';
import {
  FaUserFriends
} from 'react-icons/fa';
import {
  RiContactsFill
} from 'react-icons/ri';
import {
  IoSettingsSharp
} from 'react-icons/io5';

// Routes
import Home from './routes/Home';
import Chat from './routes/Chat';
import Contacts from './routes/Contacts';
import Settings from './routes/Settings';

function App() {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className='app'>
      <div className='sidebar'>
        <div className='logo'>
          <BsFillChatRightDotsFill />
        </div>

        <div className='nav-links'>
          <Link to='/' className={isActive('/')}>
            <BsFillChatRightDotsFill />
          </Link>
          <Link to='/contacts' className={isActive('/contacts')}>
            <RiContactsFill />
          </Link>
          <Link to='/settings' className={isActive('/settings')}>
            <IoSettingsSharp />
          </Link>
        </div>

        <div className='user-profile'>
          <Link to='/profile'>
            <FaUserFriends />
          </Link>
        </div>
      </div>

      <div className='content'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/chat/:id' element={<Chat />} />
          <Route path='/contacts' element={<Contacts />} />
          <Route path='/settings' element={<Settings />} />
        </Routes>
      </div>
    </div>
  );
}

function MainRouter() {
  return (
    <Router>
      <App />
    </Router>
  );
}

export default MainRouter;