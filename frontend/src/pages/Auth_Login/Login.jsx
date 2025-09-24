import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import { FaGoogle, FaFacebookF } from 'react-icons/fa';

const Login = () => {
  const [username, setUsername] = useState(''); // biến lưu tên đăng nhập username , setUsername thay đổi khi người dùng nhập trong input
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const [error, setError] = useState(''); // biến lưu thông báo lỗi nếu đăng nhập không thành công

  const handleSubmit = (e) => {
    e.preventDefault();

    if (username === 'admin' && password === '123456') {
      // Tạo token giả + lưu user để Navbar của bạn nhận ra đã đăng nhập
      const access_token = 'demo-token-' + Date.now();
      localStorage.setItem('access_token', access_token);

      navigate('/'); // chuyển về trang chủ
    } else {
      setError('Wrong username or password'); // hiển thị thông báo lỗi nếu đăng nhập không thành công
    }
  };

  return (
    <div className="login-container">
      <div className='login-left'>
        <h1>Sign in</h1>
      </div>
      <div className='login-right'>
        <form onSubmit={handleSubmit}>
          <div className='form-group'>
            <div className='form-column'>
              <label htmlFor='username'>Username</label>
              <input type='text' id='username' name='username' required onChange={(e) => setUsername(e.target.value)} value={username} />
            </div>
            <div className='form-column'>
              <label htmlFor='password'>Password</label>
              <input type='password' id='password' name='password' required onChange={(e) => setPassword(e.target.value)} value={password} />
            </div>
            <button type='submit'>Login</button>
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {/* Social login */}
            <div className="social-login">
              <button className="google-login">
                <FaGoogle />
              </button>
              <button className="facebook-login">
                <FaFacebookF />
              </button>
            </div>            
          </div>

        </form>
      </div>
    </div>
  )
}

export default Login
